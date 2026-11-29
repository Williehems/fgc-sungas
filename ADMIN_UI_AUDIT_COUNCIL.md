# Council Audit: FGC Admin UI & Features

Audited **agent-led** via the `multi-agent-meeting` skill (no scripts).
Roles played per `references/agent-roles.md`. Ground truth taken from the codebase
at `C:\Users\willi\my-projects\fgc-8th-kadiri` as of 2026-10-24.

## 1. Meeting basics
- **Topic:** The FGC-8th-Kadiri admin panel is "mediocre" — audit the current
  surface, rank the gaps, and produce a phased fix plan.
- **Objective:** Prioritise admin-UI / features work; decide what ships next.
- **Constraints:** Next.js 14.2 / React 18 / TS strict / Tailwind 3.4.1 /
  pg 8.23 / zod 4.4.3; Windows dev (powershell 5.1, no `&&`); local Postgres
  already wired (`.env.local`, trust auth on 127.0.0.1:5432); `max:5` pg pool;
  do NOT `npm run build` while dev serves.

## 2. Attendees
| Role | Domain | Personality / lens |
|---|---|---|
| Frontend Engineer | FE architecture, perf, compat | user-obsessed, metrics-driven |
| Security / Web-Vitals Specialist | info-sec, CSP, perf budgets | risk-averse, evidence-first |
| UX Designer (a11y + SEO) | interaction, IA, accessibility | detail-oriented, journey-minded |
| DevOps Engineer | deploy, observability, infra cost | pragmatic, stability-first |
| Product Manager | value, roadmap, effort | outcome-driven, trade-off-aware |

## 3. Transcript

### Stage 1 — Opening statements
> **FE:** I opened the dashboard (`app/admin/(gated)/page.tsx`). It's a list of
> three white cards with counts and "New"/"View all" links. That's it. No recent
> items, no search, no quick-create from the landing. It tells the admin
> *how many* rows exist but nothing *actionable*. I have to click through to do
> anything. The list pages (`records/page.tsx`) repeat the same sparse row:
> a badge, a date, an edit link, and a `<AdminDeleteConfirm>`. No pagination,
> no search, no filter. On a growing church this is an N-row scroll-fest.

> **SECURITY:** Two things jumped out. (1) CSRF: `/admin/api/logout` (form
> POST), the delete routes (form POST via `AdminDeleteConfirm`), and the login
> mutation (`fetch` to `/admin/api/login`) are all state-changing and carry the
> `fgc_admin` session cookie. The cookie is `HttpOnly; SameSite=Lax; path=/admin`,
> which *partially* mitigates cross-site form POSTs today — but login is a JSON
> `fetch` that doesn't set `credentials`, and there's **no CSRF token** anywhere
> as defense-in-depth. (2) Login has no rate-limit / lockout and is a single
> shared password (`smokepw`). One guessed password and the whole site's
> content is editable.

> **UX (a11y/SEO):** The good: `AdminDeleteConfirm` is actually well-built —
> `role="dialog"`, `aria-modal`, focus trap, Escape-to-close, focus return,
> progressive enhancement via real `<form method="post">`. The bad: the *trigger*
> is a red text link ("delete"), so destructive actions hide in plain sight. And
> the confirmation text is literally "This cannot be undone." That line trains
> users to fear deletion. More broadly, there's no bulk action bar, the record
> edit form (`admin-record-form.tsx`) throws three locale columns at you
> (`sm:flex-row` of `en`/`yo`/`pcm`) with zero markdown preview, and the schema
> has no `created_at`/`updated_at`/`author` — so the UI can't even tell you *who*
> or *when*.

> **DEVOPS:** `force-dynamic` + `revalidate = 0` on every admin route means zero
> caching of reads; fine for a one-admin dev setup, but with the `pg` pool at
> `max:5` and any growth, unbounded list queries will contend the pool. Also:
> hard-delete only + "cannot be undone" means a single misfire is unrecoverable.
> We ship no backup/restore guidance in the README, and there's no
> `pg_dump` cadence.

> **PM:** Stack the value gaps and I see five that matter to the people who
> actually run this site: (1) search + filter across records/media/events,
> (2) bulk delete, (3) soft-delete + undo, (4) markdown preview in the editor,
> (5) created-by + audit trail. Everything else is polish. I'd also flag the
> dashboard is a dead-end hub — it should at minimum show *recent* rows and let
> you quick-add from it.

### Stage 2 — Open discussion
> **FE:** On the form — `AdminRecordForm` is controlled, `saving` state only,
> no local validation, date picker with no default. The body `<textarea>` is
> `font-mono` but has no character counter, no markdown quick-help. A pastor
> who pastes body text doesn't know if their headings rendered.

> **SECURITY:** Reinforcing: the `fetch("/admin/api/login", { method: "POST" })`
> in `app/admin/login/page.tsx` omits `credentials: "include"`. Login *sets*
> the cookie via `Set-Cookie` header server-side, so the cookie lands — but any
> future client-side mutation (e.g., an in-place edit) must *include*
> credentials, or it'll silently run unauthenticated and 401. That's a latent
> footgun. I'd want an auth-fetch wrapper rather than raw `fetch`.

> **UX:** On the theme — login page is full-dark (`bg-ink text-cloud`), but the
> dashboard and lists are light (`bg-cloud`/`ring-ink`). An admin logging in
> sees a dark screen then a stark light UI. No toggle. Not broken, but it reads
> "two different products." Also the records list shows `record.type` as a
> pill badge (minutes / report / other) but no visual distinction of *status* —
> everything looks published.

> **DEVOPS:** The 5-stage delete route (`route.ts`) does `redirect("/admin…")`
> which Next turns into a 307 control-flow throw. We already proved the authed
> delete → 307 → row gone path works against real Postgres. So the plumbing is
> fine; the *experience* around it is what's weak (no undo, no trail).

> **PM:** Effort check. Soft-delete is the smallest lever with the biggest
> safety payoff: add `deleted_at timestamptz` (nullable), scope `listRecords`
> to `deleted_at IS NULL`, add an `/admin/records/trash` view + a 5s "undo"
> toast. Search is bigger (full-text on the jsonb title/body). Bulk select is
> medium. Preview is medium (render `<Markdown>` in an adjacent pane).

### Stage 3 — Deep debate
> **SECURITY (pressing):** The CSRF gap isn't theoretical for the *logout* and
> *delete* forms. `SameSite=Lax` blocks cross-site **POST** form submissions
> from sending cookies *in most browsers* — but legacy Safari < 13 and some
> embed contexts are edge cases, and `Lax` does NOT protect against same-site
> subdomains or server-side request forgery. I want a synchronizer token: emit
> `csrf_token` per session, require it as a hidden `<input>` on every state
> POST, validate in route handlers. This also fixes the `credentials` concern
> for login by moving mutations onto a token-aware path.

> **FE (pushback):** The token adds a full render-pass on client forms. The
> login `fetch` is the one place we can't trivially add a hidden input
> without server-rendering a token. I'd fold it in via the session cookie
> itself (double-submit: token = cookie suffix), so `AdminDeleteConfirm`'s form
> can read `document.cookie` and attach the token. No extra round-trip.

> **UX:** I'll trade the CSRF debate for something concrete: the "This cannot
> be undone" line is actively harmful. Replace it with soft-delete + undo, and
> reword the dialog to "This will be moved to Trash. You can restore it later."
> That single copy change + undo removes the fear signal and *prevents* the
> data-loss risk Security is worried about. Kills two birds.

> **DEVOPS:** Soft-delete also unbreaks my backup concern: we never lose data,
> so a nightly `pg_dump` becomes "nice to have" rather than "existential."
> But I still want a documented restore script in README — church treasurer
> accidentally hard-deletes after we ship hard-delete-backdoor? No.

> **PM:** Priority clarity. Search is the highest *usage* win, but soft-delete
> + undo is the highest *safety* win with the lowest effort. These are
> independent, so do both in Phase A. Preview and dark-toggle are Phase B —
> polish that helps but doesn't unblock adoption.

### Stage 4 — Consensus
All roles converged on a **three-phase hardening**. No objections to the ordering.

**Phase A — Safety & correctness (next sprint, ~3-4 dev days)**
- Soft-delete: add `deleted_at timestamz` to `records`/`media`/`events`;
  scope list/queries to `IS NULL`; add `trash` views; add 5s undo toast.
- Rewrite `AdminDeleteConfirm` copy: "moved to Trash … restore later".
- CSRF double-submit token tied to the session cookie; hidden input on delete
  + logout forms; validate in route handlers.
- Login rate-limit (per-IP, N attempts / cooldown); auth-fetch wrapper for
  any future client mutations.

**Phase B — Daily-driver ergonomics (~3-4 dev days)**
- Search/filter/sort + pagination on list pages (full-text on jsonb title/body).
- Bulk select + bulk delete → trash.
- Markdown preview pane in `AdminRecordForm`.
- Dashboard enrichment: recent rows + quick-add tile.

**Phase C — Polish & operability (~2 dev days)**
- Dark-mode toggle (sync login palette into dashboard).
- Audit log table (`admin_audit: user, action, row_id, ts`).
- README backup/restore + `.env.local` prod `Secure` cookie note.

### Stage 5 — Decision
**GREEN on Phase A immediately.** Re-scope `AdminDeleteConfirm` to submit the
form normally (no-JS fallback preserved), attach CSRF token, reword copy.
Soft-delete first, then ship the existing hard-delete path as a "permanent
delete" admin-only action from Trash later.

## 4. Decision
- Proceed **Phase A first** (soft-delete + undo, CSRF token, login rate-limit).
- Defer Phase B/C until Phase A is verified against local Postgres (re-run the
  authed-delete smoke against the new `deleted_at` flow).
- Do **not** touch the working hard-delete route handler code shape — only layer
  soft-delete *above* it; the 307→row-gone contract we already proved stays intact.

## 5. Key arguments
- For (Phase A first): data recovery is the #1 admin anxiety; soft-delete is
  low-effort + makes the "cannot be undone" copy obsolete; CSRF is a real
  (if partially-mitigated) gap; undo removes the fear signal.
- Against / deferred: search & preview are higher *usage* lift but not safety
  gates; dark-toggle is cosmetic.
- Compromise adopted: soft-delete buys both the UX safety win *and* the
  insurance that makes backups non-critical during rollout.

## 6. Risks & mitigations
| Risk | Likelihood | Severity | Mitigation |
|---|---|---|---|
| Undo window expires → user loses a row | high | medium | Trash view + admin hard-delete; document nightly `pg_dump` in README |
| CSRF token breaks no-JS delete fallback | medium | low | Keep native `<form method="post">` + hidden token input; token rendered server-side |
| `max:5` pool + uncached list queries under load | medium | medium | Cache list queries for ~5s (`revalidate`/`stale-while-revalidate`) once multi-admin |
| Login rate-limit locks out legit user | low | low | Per-IP cooldown, not account lockout; 5 min window |
| Soft-delete scopes leak into public archive | low | high | Audit every `SELECT` in `lib/queries.ts`; add a test asserting soft-deleted rows are invisible to public routes |

## 7. Next actions
- **Immediate:** add `deleted_at` to `db/schema.sql`; add `DELETE → UPDATE deleted_at SET …` path in `lib/queries.ts`; re-scope `list*` to `deleted_at IS NULL`.
- **This sprint:** rewrite `AdminDeleteConfirm` copy + attach CSRF token; add `AdminTrash` view per kind; add undo toast.
- **Verify:** re-run the local-Postgres smoke (authed delete → row *soft*-gone from list, hard-gone from nowhere; unauth → 401) before any `npm run build`.
- **Log:** append Phase-A completion to `progress.md` "Verification log".

Status: **Phase A green-lit; Phase B/C parked.** See repo `progress.md` §Phase 4 for the hardened backlog.
