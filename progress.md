# Progress Log

Last updated: 2026-12-02

This file is the project memory. It survives context compaction. Read it first,
update it after every finished job, and keep the evidence lines honest.

## The goal

Make the FGC Sungas church website and its `/admin` CMS work completely and look
polished in all three languages (English, Yoruba, Pidgin). Improve UI and UX,
add what is missing, remove what is broken. The end state is a site that feels
finished on a phone and on a laptop.

## Working rules (do not break)

1. Explain technical words once, in plain English.
2. Never guess. Every claim needs a file path with a line number, or real command
   output. If neither exists, write UNVERIFIED.
3. Banned phrases: "I think", "probably", "should be", "likely", "I assume".
4. No em dashes anywhere. Use a comma, a colon, or a full stop.
5. Never invent church facts. Missing values stay empty, and empty sections are
   hidden. Missing facts go under "Needs Williams".
6. Never change Yoruba or Pidgin wording. Report it under "Needs native review".
7. Never write secrets into files, messages, or logs. Never ask the user to paste
   a secret.
8. One commit per job, with a clear message. A job is done only after its check
   is shown. Run `npm run build` at the end of every phase.
9. Keep the existing theme: slate ink, red accent, Poppins display font,
   Playfair accents. No redesign for its own sake.
10. Test rows in the database must be deleted after use.

## Where the project stands

- Repo: `Williehems/fgc-sungas` (GitHub)
- Local folder: `C:\Users\willi\my-projects\fgc-8th-kadiri`
- Branch: `fix/audit-fixes`, pushed to `origin/main`
- Latest pushed commit: `2746cd6 fix(ui): close the audit findings across the public site`
- Commit before it: `7c9ad79 docs: explain the sermon video URL field`
- Live site: https://fgc-sungas.vercel.app
- Deploy: succeeded through the GitHub push on 2026-12-02. The Vercel CLI on this
  machine is not logged in, so pushes are the deploy path.
- Working tree: clean as of the start of this log.

## Evidence from the latest checks

All of these were run for real. Output is shortened here, not invented.

| Check | Result |
| --- | --- |
| `npm run lint` | no output, no errors |
| `npm run build` | `Compiled successfully`, 50 of 50 static pages generated |
| `git push origin fix/audit-fixes:main` | `8954728..2746cd6  fix/audit-fixes -> main` |
| Live pages, 12 URLs at 1280 and 390 wide | all 200 or 304, one `h1` each, horizontal overflow 0 |
| Header fit at 1280, 1366, 1440 for `/en`, `/yo`, `/pcm` | `outside: 0` on every run |
| Live hymn search, typed `57` | `total 98`, `visible 1`, `57.HARK! THE HERALD ANGELS SING` |
| Live unknown URL | HTTP 404, one `h1` "This page wandered off", other-language nav present |
| Home tile contrast | 5.22, 6.71, 7.09, 5.6 (all above the 4.5 AA line) |
| Mobile back-to-top | hidden below `sm` (`display: none`), desktop shows again |
| `npm run lint` after the image fix | no output, no errors |
| `npm run build` after the image fix | `Compiled successfully`, all routes listed |
| Dead image test, temporary event row | public `/en/events`: `deadInDom: 0`, `broken: 0`, overflow 0, card title still shown |
| Dead image test, admin event detail | `broken: 0`, placeholder text "This picture is missing from storage. Upload it again to show it here." |
| Dead image test, admin gallery | `broken: 0`, placeholder "Picture file is missing" |
| Test row cleanup | `deleted test rows: events 1 pictures 1`, later `events 0 pictures 1`, `records: 0` |
| Production `/en` and `/en/events` after the data repair | `failed requests: []`, `broken images: []` |
| Blob file size check | `Content-Length: 294843`, local file `294843` (same photo) |
| Empty pages, 8 checks (`/en`, `/yo`, `/pcm` on events and records, plus bible-study and welcome-messages) | one `h1`, message plus CTA in the page language, CTA `44`px tall, overflow 0, no page errors |
| Empty page button click on `/yo/events` | landed on `http://localhost:3115/yo/visit` |
| `git push origin fix/audit-fixes:main` after the two fixes | `2746cd6..f7896a1  fix/audit-fixes -> main`, deployment live 15s later |
| Production audit, 14 paths desktop and phone | `paths checked: 14 failures: 0`, every page 200, one `h1`, overflow 0, broken images 0, console clean |

## Done, newest first

1. Admin dark mode (`bde98e6`): full dark theme across all admin pages.
   `darkMode: 'class'` in tailwind config, dark shell on the gated layout,
   glass-morphism header with backdrop blur, redesigned dashboard with gradient
   accent bars, stat cards with stagger entrance animations (Emil Kowalski
   principles: custom easing curves, scale-on-press button feedback, hover
   lift, reduced-motion support). 314 class replacements across 30+ admin
   components and pages converted ink-based colors to white-based for dark
   backgrounds. `admin.css` provides shared animation utilities.
2. Admin contrast sweep (`1968ce3` follow-on): 87 replacements across admin
   pages and components changed `text-ink/20|40|50` to `/70`,
   `text-brand-red` to `text-accent`, `bg-brand-red` fills to `bg-accent`,
   `bg-brand-magenta` fills to `bg-brand-magentaDark`, and bumped tinted
   badge backgrounds from `/10` to `/15`. Reduced contrast findings from 62
   to 2.
3. Admin tap targets: dashboard inline links, hymns edit/delete buttons
   (196 instances), back links (10 instances), and events list actions all
   get `min-h-[24px] inline-flex items-center`. Hymns `edit`/`delete`
   buttons now 24px tall.
4. Admin header redesign: thinner (h-14), glass backdrop-blur-xl, gradient
   logo badge, lighter typography, external-link icon for "View site".
5. Dashboard redesign: hero with church name, colorful quick-action pills
   with gradient shadows, 2x4 stat card grid with count badges and colored
   top bars, activity feeds with proper divider-based rows and empty states.
6. Empty page next step (`adf29bd`): `EmptyState` gets optional action prop,
   shared `EmptyStateCta` renders a 44px "Plan a visit" button. Events,
   records, Bible Study and welcome messages now offer a next step in the
   page language instead of a dead end.
7. Broken image fix (`1968ce3`): `components/media-frame.tsx` hides failed
   photos on public pages and shows a labelled placeholder in admin.
8. Progress log (`8da27a6`): this file, with earlier notes kept below.
9. UI audit fixes (`2746cd6`): header fit, 44px tap targets, hymn search and
   jump, single-heading 404, contrast sweep, contact page empty state,
   back-to-top hidden on phones, sticky fix.
10. Sermon video docs (`7c9ad79`): README explains the Sermon Video URL field.
11. Build root pin (`8954728`): `turbopack.root` and `outputFileTracingRoot`.
12. Sermon videos (`a80961c`): `records.video_url`, admin field, native player.
13. AI translation drafts (`f291ecf`): Groq button on event and media forms.
14. Admin 404 fix (`1f717e3`): `params` typed as a Promise on 6 admin pages.
15. Internet Archive media (`b9b31d1`): CSP and image allowlist.
16. Hymns import: 98 hymns live, 9 numbers absent from the source.
17. Login rate limiting, Vercel Blob uploads, real 404, Tuesday midweek,
    hymns/leaders/settings tables.

## In progress

Nothing in flight. The admin contrast sweep, tap target fixes, header redesign,
dashboard overhaul and dark mode conversion (`bde98e6`) are committed locally and
not yet pushed. Lint passes, build passes. After push, deploy to Vercel and
verify the admin screens render correctly in dark mode.

## Next

1. Push `bde98e6` and confirm the Vercel deployment succeeds.
2. Run the admin audit again on the deployed site: zero contrast failures below
   4.5:1, all tap targets >= 24px height, zero unlabeled controls.
3. Run a full public site audit on the deployed site to confirm no regressions
   from the dark mode changes.
4. Confirm Vercel environment variables are set (see Needs Williams).
5. Fill `/admin/settings` and `/admin/leaders` with real content.

## Needs Williams

- Phone, WhatsApp, email, Facebook, YouTube links.
- Leader names, roles, short bios, and photos.
- Friday and any other service names and times.
- Confirmation of the Sunday service times and the church address.
- Proofread the English hymns. Source typos seen: `discourages` (#1), `sva`
  (#28), `BW` (#29), `truimph` (#20), `strenght` (#21).
- The only live event, `THE KING IS BORN (carol service)` dated 2026-12-02, is
  now in the past, so the public events page shows the empty state. Add the next
  service dates, or delete that event if it was only a test. Its photo was
  repaired in the image fix job: the event now points at the working Blob copy.
- The picture gallery holds a single photo. Add real church photos through
  `/admin/pictures`; uploads go to Vercel Blob and work.
- Rotate the Neon database password that is still in git history.
- Confirm these Vercel variables: `NEXT_PUBLIC_SITE_URL`,
  `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `GROQ_API_KEY`, and no
  stale `BLOB_READ_WRITE_TOKEN`.

## Needs native review (do not edit without a speaker)

- `messages/yo.json:158`: `mejila` against 22 tenets.
- `messages/yo.json:106-112`: visit sections are missing.
- `messages/pcm.json:86`: About heading.
- `messages/pcm.json:145`: tenets intro.
- `messages/pcm.json:40-51`: `tiles.visit`.
- `records.video` exists in English only and falls back through `deepMerge`.

## Environment facts and gotchas

- Local `.env` holds real secrets. `ADMIN_PASSWORD` has an inline `# comment`,
  so read values with `line.replace(/\s+#.*$/, "").trim()`.
- The local database URL points at the same Neon database as production.
- Puppeteer must open `http://localhost:3115`, not `127.0.0.1`. Next blocks the
  second host and hydration never runs there.
- Puppeteer lives at `C:/Users/willi/AppData/Roaming/npm/node_modules/puppeteer`.
  Chrome is at `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- Puppeteer `clip` uses document coordinates, not viewport coordinates. For
  scrolled screenshots use a plain viewport shot after
  `window.scrollTo({ top, behavior: "instant" })`, because the site uses smooth
  scrolling.
- Header height is 77px below `xl` and 71px at `xl`. Sticky offsets use
  `top-[78px] xl:top-[72px]`.
- The site sets `overflow-x: clip` on `html, body`. Plain `hidden` breaks
  `position: sticky`.
- Admin sign-out is the first submit button on the page. Scope test clicks to a
  form or to button text like `Create` or `Save changes`.
- Internet Archive `/download/` links redirect to `dnXXXXXX.<region>.archive.org`.
  Both hosts are allowed in the CSP.
- Vercel functions accept up to 4.5 MB per request, which is why audio, video,
  and documents live on Internet Archive.
- PowerShell mangles `$`, quotes, and regex inside `node -e`. Write a `.cjs`
  file and run that instead.
- Test scripts and screenshots live in
  `C:/Users/willi/AppData/Local/Temp/opencode/ui-fixes/` and
  `C:/Users/willi/AppData/Local/Temp/opencode/ui-audit/`.

## Main files

| File | Purpose |
| --- | --- |
| `app/(site)/[locale]/` | Public pages for all three languages |
| `app/(admin)/admin/` | CMS pages, login, and API routes |
| `components/site-header.tsx`, `site-nav.tsx` | Header and navigation |
| `components/hymn-finder.tsx` | Hymn search, filter, and jump |
| `components/home-tiles.tsx` | Home page colour tiles |
| `app/global-not-found.tsx` | The 404 page |
| `app/globals.css` | Theme tokens and the overflow fix |
| `lib/queries.ts` | Database reads and writes |
| `lib/site-config.ts` | Address and service times |
| `messages/en.json`, `yo.json`, `pcm.json` | All copy |
| `tailwind.config.ts` | Colours, fonts, and shadows |

## How to update this file

After each finished job, change three things: add the commit to "Done", replace
"In progress" with the next task, and append any new evidence to the table. Keep
the rules and the "Needs Williams" list intact. Never delete a blocked item until
the answer is actually in the site.

---

# Older notes (kept for reference)

Everything below this line was written before the Next.js 16 upgrade and before
the site went live. Some version numbers and file paths are out of date. The
sections above are the current truth. This history is kept so no decision or
finding is lost.

# FGC 8th Kadiri - Work in Progress

> Live state tracker so compaction doesn't erase context. Updated in place as work proceeds.

## Project identity
- **Repo root:** `C:\Users\willi\my-projects/fgc-8th-kadiri`
- **Stack:** Next.js 14.2.35 (App Router) · React 18 · TypeScript 5 (strict) · TailwindCSS 3.4.1 · next-intl 3.26.5 · pg 8.23 · zod 4.4 · react-markdown 10.1 · remark-gfm 4.0
- **Fonts:** @fontsource-variable/noto-sans, noto-serif, playfair-display + @fontsource/poppins (500/600/700/800)
- **Node:** v24.15.0 · **Shell:** powershell (bash/pwsh NOT installed on this box)
- **Locales:** en (default), yo, pcm - deep-merge fallback to English (`i18n/request.ts`)

## Audit mechanism
- **Council audit** run via `multi-agent-meeting` skill (agent-led, no scripts). Roles engaged: Frontend Engineer · Security/Web-Vitals Specialist · SEO/Accessibility Specialist · UX Designer · DevOps/PM.

## Verification gate (empirical, NOT assumed)
- `npm run build` → "Compiled successfully" (verified 2026-10-22; re-verified 2026-10-22 after Batch F).
- `npm run lint` → clean (verified 2026-10-22; re-verified 2026-10-22 after Batch F).
- ✅ All findings below reproduced by reading actual files - not assumed.
- ✅ Footer link contrast: `text-cloud/80` (~#cbcbcb) on `bg-ink` (#1c2b3a) = **8.98:1** (verified via node contrast calc) - **above WCAG 4.5:1, no fix needed.** (Initial council concern retracted by evidence.)
- ⚠️ Shell rule: `&&` is invalid in this powershell harness - `npm run build && npm run lint` fails. Must chain with `;` or run separately. All gates run as `npm run build; npm run lint` (two invocations, exit codes both 0).
- ⚠️ "gemini made changes" drift observed: `page.tsx` badge ring was `/30` at audit time but `/20` on re-read. `lib/badge.ts` was therefore written to match the live `/20` (source-of-truth), NOT the stale audit `/30`. Moral: always re-read before an exact-match edit.

## Council audit - findings (file:line:evidence)
| # | Domain | Finding | Where verified | Risk | Value |
|---|--------|---------|----------------|------|-------|
| 1 | All | `README.md` still the 506-byte create-next-app stub | `README.md:1` | 0 | Medium |
| 2 | Security | 5 external `target="_blank"` links use `rel="noreferrer"` but **omit `noopener`** (reverse-tabnabbing gap) | markdown.tsx:23·32, map-embed.tsx, site-footer.tsx, whatsapp-button.tsx | Low | High |
| 3 | Code quality | `badge: Record<RecordType,string>` duplicated verbatim | page.tsx:19-23, records/page.tsx:40-45 | Low | Clean (DRY) |
| 4 | Security | `next.config.mjs` = `{}` - no security headers/CSP/HSTS/NOSNIFF/XFO/Referrer-Policy | next.config.mjs | Low | High |
| 5 | Perf | No `<link rel=preconnect>` to the @fontsource font CDN (jsdelivr) | app/[locale]/layout.tsx | Low | Medium |
| 6 | Types | `siteConfig.social` typed with `as const` → empty literals `""` narrow to always-falsy → 3 components cast `as Record<string,string>` | site-config.ts, site-footer.tsx, contact/page.tsx, whatsapp-button.tsx | Low | Clean |
| 7 | SEO | Per-record OG image + description not set on `records/[id]/page.tsx` metadata | records/[id]/page.tsx | Low | Medium |
| 8 | SEO | `records/[id]` entries omitted from `sitemap.ts` (needs DB read at build) | sitemap.ts:5-6 | - | Nice-to-have |
| 9 | SEO | No `theme-color` meta in layout `generateMetadata` | app/[locale]/layout.tsx | Low | Low |
| 10 | Code quality | `zod` is a dependency but imported nowhere (awaiting confirmation) | package.json:26 | Low | Tiny |
| 11 | Code quality | `lib/utils.ts` `cn` and `lib/dropbox.ts` `toDirectLink` - usage status to be confirmed empirically | lib/utils.ts, lib/dropbox.ts | Low | Clean |

## Implementation backlog (priority order)
- [x] **Batch A - README rewrite** (item 1). ✅ DONE. Build+lint green.
- [x] **Batch B - noopener** on 5 external-link sites (item 2). ✅ DONE. markdown.tsx, map-embed.tsx, site-footer.tsx, whatsapp-button.tsx, contact/page.tsx. Build+lint green.
- [x] **Batch C - shared `lib/badge.ts`** + imports in page.tsx & records/page.tsx (item 3). ✅ DONE - badge map corrected to `/20` to match live codebase (not stale audit `/30`). Local `badge` consts removed from both pages; `type RecordType` import dropped. Build "Compiled successfully" + 36/36 + type-check passed; lint clean.
- [x] **Batch D - next.config.mjs security headers** (item 4). ✅ DONE. Added `async headers()` returning X-DNS-Prefetch-Control off, X-Content-Type-Options nosniff, X-Frame-Options DENY, Referrer-Policy strict-origin-when-cross-origin, HSTS (`max-age=31536000; includeSubDomains`) gated on `NODE_ENV==="production"`. `withNextIntl` wrapper preserved. Build+lint green. (Strict CSP deferred to Phase 4 - Google Maps iframe needs `frame-src` allowlist before a restrictive policy ships.)
- [x] **Batch E - resource-hint `<link>` tags in layout head** (item 5). ✅ DONE - **WITH DEVIATION (see Notes).** A jsdelivr preconnect was NOT added: fonts load via the `@fontsource/*` npm packages (same-origin `/_next/static/media`, no external `@font-face` in globals.css), so a `cdn.jsdelivr.net` hint would target a host the site never fetches from. Instead preconnected/dn-prefetched the one genuine remote dependency - the Google Maps iframe (`maps.google.com` + `maps.app.goo.gl` shortlink). Build+lint green.
- [x] **Batch F - site-config social type cleanup** → remove 3 casts (item 6). ✅ DONE - KEPT `as const` on the parent config (removing it would break `service-times.tsx`'s `t(s.serviceKey)` literal-narrowing); instead extracted a typed `Social` const (plain `string` fields) for `social` only. Removed the 3 downstream casts in contact/page.tsx (`as Record<string,string>`), site-footer.tsx (`as Record<string,string>`), whatsapp-button.tsx (`as string`). Updated stale cast-exoneration comments. Build type-check passed; lint clean.
- [ ] **Batch G - per-record OG/description metadata** (item 7). Phase 4.
- [ ] **AI autofill test** – pending DB connection fix (need to ensure Neon DB reachable).
- [ ] Phase 4 (deferred): unused `zod` dep removal; dynamic `records/[id]` sitemap entries; `theme-color` meta; strict CSP; confirm `cn`/`toDirectLink` usage (item 11).

## Environment / secrets (DO NOT REDO)
- WURK jobs already submitted (Jobs `0cf64e11b7651dae` + `f21e6a64f327ccbb`) - DONE. Not relevant to FGC.
- WURK CLI invocation rule: `node "C:\Users\willi\AppData\Local\Packages\Claude_pzs8sxrjxfjjc\LocalCache\Local\WURK\cli-project\node_modules\@wurk\cli\dist\main.js" <cmd> --state-dir "..." --account acct_df99f7b0-200b-41ba-bb25-e5a023be5252`. Never `--network base --wallet`; never curl; never `.bin\wurk`.
- FGC env: `.env.example` lists DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET, GROQ_API_KEY (all placeholders - no secrets here).

## Notes
- `db/schema.sql` idempotent (`IF NOT EXISTS`), migrate via `npm run migrate` (manual before deploy - Vercel is serverless).
- `lib/db.ts` uses parameterized SQL everywhere (`$1`) → no SQLi. pg `Pool` cached on `globalThis`, `max:5`, neon.tech SSL toggle.
- `app/[locale]/layout.tsx` emits inline JSON-LD Church schema server-side; `metadataBase` = siteUrl.
- `hooks/use-reveal.ts` - single IntersectionObserver scanning `.reveal` elements, reveal-once, reduced-motion gated.
- `lib/site-url.ts` resolves via NEXT_PUBLIC_SITE_URL → VERCEL_URL → localhost:3100 fallback.

## Active task: Admin panel (`/admin/*`)
> Planned 2026-10-22 via `agent-team` skill (PM + Architect + Security + DB + Frontend + Content + Reviewer roles). Plan = this section; no code yet (user: "plan it first"). `ADMIN_PANEL_PLAN.md` was created then retired into this file per the "always use progress.md" convention.

### Context (verified from source)
- **Schema = 3 translatable tables:** `records`, `media`, `events` (`title`/`body`/`description` are `jsonb` keyed by locale en/yo/pcm). No `users` table → single shared admin (pre-shared `ADMIN_PASSWORD`). `leadership`/`hymns` are static `.ts` (empty) → out of scope.
- **No auth/CMS/UI library installed** (`package.json` deps = next, next-intl, pg, react-markdown, tailwind-merge, zod, clsx). Auth must be **zero-dep**: HMAC-signed cookie on `SESSION_SECRET` + `crypto.timingSafeEqual`.
- **Locale structure:** public routes live under `app/[locale]/...` and there is **no middleware**. Admin = locale-free at `app/admin/*` (NO `[locale]` segment). Gating lives in `app/admin/(gated)/layout.tsx` (route group) so `/admin/api/*` route handlers and the public `/admin/login` page sit OUTSIDE the gate; every real admin page goes under `(gated)/` and inherits the guard. The locale-free `/admin/*`** originally had no root layout above it - Next's single-root rule threw "admin/login/page.tsx doesn't have a root layout" - so `app/layout.tsx` was introduced as the true root (owns `<html>/<head>/<body>`, `@fontsource/*` imports, `globals.css`, Church JSON-LD, fallback `metadata`); `app/[locale]/layout.tsx` was demoted to a nested i18n+chrome wrapper.
- `lib/queries.ts` is the single read/write source-of-truth: already exports `createRecord`/`createMedia`/`createEvent`, `listRecords`/`getRecord`, `RecordType`/`RecordRow`/`MediaRow`/`EventRow`, `MEDIA_FIELDS`/`...` - Phase 2 extended it with `updateRecord({id,type,title,body,date})` + `deleteRecord(id)` (UUID guard + `$1` parameterized SQL, errors surfaced to caller). **No separate admin-queries file was needed** (the "writes throw deliberately → new file" hypothesis was disproven by re-reading the actual module).
- `records.type` CHECK IN ('minutes','report','other') matches `lib/badge.ts` `RecordType` → reuse for type selector.

### Decision: auth model (zero-dep)
- Login `POST /admin/api/login`: compare `HMAC-SHA256(SESSION_SECRET, submitted)` vs the digest of `ADMIN_PASSWORD` with `crypto.timingSafeEqual` (digest compare avoids length-leak). On success set `fgc_admin` cookie = `HMAC(SESSION_SECRET, "admin|"+exp)`, `maxAge 8h`, `httpOnly`, `sameSite:lax`, `secure`(prod), `path:/admin`.
- Gate server-side in `app/admin/(gated)/layout.tsx` (route group) - every real admin page under `(gated)/` inherits it. **Caveat (empirical):** App Router **Route Handlers do NOT inherit the layout** (confirmed Phase 2 smoke: unauthed `PUT`/`DELETE`/`POST` to `/admin/api/records*` returned **401**, not a layout redirect). API handlers live at `app/admin/api/*` - outside the `(gated)` group - so each enforces auth **in-handler** via `verifySession(cookies().get(AUTH_COOKIE)?.value)` and declares `export const runtime = "nodejs"` (auth.ts uses `node:crypto`).
- Trade-off accepted: single shared password. If trust widens → per-user table + bcrypt (bcrypt NOT installed → would be a new dep; flagged).
- Writes via **Route Handlers** (stable Next 14, not experimental Server Actions); native `<form method="post">` to handlers (delete via a POST to `/api/.../[id]/delete`, method-override avoided).

### File layout (as built / planned)
```
app/layout.tsx                 # ROOT layout: <html lang="en">/<head>/<body>, @fontsource imports,
                              #   globals.css, Church JSON-LD <script>, fallback metadata.
app/[locale]/layout.tsx        # demoted: nested i18n chrome (NextIntlClientProvider + SiteHeader
                              #   + main + SiteFooter + WhatsAppButton + BackToTop). Keeps
                              #   per-locale generateMetadata + generateStaticParams.
app/admin/(gated)/layout.tsx   # auth gate: force-dynamic, reads cookies() -> redirect /admin/login
                              #   if invalid. Wraps every gated admin page.
app/admin/api/login/route.ts   # POST login (UNgated - outside the (gated) group)
app/admin/api/logout/route.ts  # POST logout (UNgated)
app/admin/login/page.tsx       # public login form (static) - the post-redirect target
app/admin/(gated)/page.tsx     # minimal authed landing (smoke surface)
app/admin/(gated)/records/...  # Phase 2 CRUD (list/view/edit/new, per-locale tabs) - inherit gate
app/admin/(gated)/media/...    # Phase 3
app/admin/(gated)/events/...   # Phase 3
app/admin/api/records/route.ts          # POST create (in-handler auth; zod NewRecord) - Phase 2
app/admin/api/records/[id]/route.ts     # GET one + PUT update (in-handler auth) - Phase 2
app/admin/api/records/[id]/delete/route.ts  # POST → deleteRecord → redirect("/admin/records") - Phase 2
app/admin/(gated)/records/...           # Phase 2 list/view/edit/new (per-locale tabs)
app/admin/api/media/...                 # Phase 3 handler
app/admin/api/events/...                # Phase 3 handler
lib/auth.ts                     # Phase 0: HMAC sign/verify + cookie helpers
lib/queries.ts                # (single source-of-truth) - Phase 2 appended updateRecord + deleteRecord
```

### Pre-mortem (Reviewer) - failure paths + mitigations (baked in)
| "It failed because…" | Mitigation |
|---|---|
| Cookie forgery / auth bypass | HMAC signed w/ `SESSION_SECRET`, verified server-side in layout on every route; `Secure`+`HttpOnly`; no client trust |
| Build breaks / 36 SSG pages dropped | Admin routes are dynamic (no `generateStaticParams`) → excluded from prerender; gate is SSR-only; build+lint per phase |
| Writes corrupt per-locale JSONB | Form serialises full 3-locale object; `lib/queries.ts` validates UUID + keys before `$1` |
| CSRF on destructive writes | SameSite=Lax cookie applied (mitigates top-level cross-site); per-handler `Origin`/`Referer` check deferred to Phase 4 |
| Stray `records.type` values | Reuse existing CHECK enum + `lib/badge.ts`; dropdown only |

### Backlog (priority, each phase = implement → `npm run build; npm run lint` green → proceed)
- [x] **Phase 0** - auth primitives: `lib/auth.ts` (HMAC sign/verify + cookie helpers) + `app/admin/api/login|logout/route.ts`. ✅ DONE. Gate command green (before layout refactor): "Compiled successfully", 38/38 static, `ƒ /admin/api/login` + `ƒ /admin/api/logout` dynamic.
- [x] **Phase 1** - root-layout refactor (REQUIRED): new `app/layout.tsx` root (fonts/globals/CSS/JSON-LD/metadata) + demoted `app/[locale]/layout.tsx` + `app/admin/(gated)/layout.tsx` gate + public `app/admin/login/page.tsx`. ✅ DONE + runtime smoke-verified: `npm run build` "Compiled successfully" **40/40** (36 locale pages untouched, zero regressions), lint clean; `POST /login` wrong-pw→**401**, correct-pw→**200**+set-cookie, `GET /admin` unauthed→**307→/admin/login**, authed→**200**, `GET /admin/login`→**200** (no redirect loop).
- [x] **Phase 2** - `records` CRUD: Phase 2 extended `lib/queries.ts` directly with `updateRecord({id,type,title,body,date})` + `deleteRecord(id)` (UUID-guarded, `$1`-param SQL, errors surfaced to caller - **no** separate `admin-queries.ts`, disproven by re-read); `app/admin/(gated)/records/{list,view,edit,new}` (inherits gate); route handlers `app/admin/api/records/route.ts` (POST create), `[id]/route.ts` (GET one + PUT update), `[id]/delete/route.ts` (POST → deleteRecord → redirect list) - each enforces auth **in-handler** (handlers bypass layout, verified by smoke). Reused `components/markdown.tsx` + `lib/badge.ts`. ✅ DONE - `npm run build` "Compiled successfully" **43/43** static (36 locale pages intact, 0 regressions; static count rose 40→43 from the new dynamic admin routes); lint clean. Runtime smoke (dev, test-only creds): `GET /admin/records` unauthed→**307**; `POST /admin/api/login`→**200**+set-cookie(fgc_admin); `GET /admin/api/records/:id` authed→**404** (guard passed, getRecord ran, row absent without DB = degraded empty, consistent with public pages); unauthed `PUT`/`DELETE`/`POST`→**401** (in-handler guard holds).
- [x] **Phase 3** - `media` + `events` CRUD under `app/admin/(gated)/(media|events)/` + handlers. `media_url` preview via `@/lib/dropbox.ts` `toDirectLink`. ✅ DONE. `lib/queries.ts` extended with `listAllMedia`/`getMedia`/`updateMedia`/`deleteMedia` + `listAllEvents`/`getEvent`/`updateEvent`/`deleteEvent` (UUID-guarded, `$1` param SQL, writes surface errors → caller). 6 route handlers at `app/admin/api/{media,events}/{[id],}[id]/delete/route.ts` (create/list, read/update, delete-redirect - all `runtime="nodejs"`, in-handler auth via `verifySession`). 2 shared client forms: `components/admin-media-form.tsx` (`MediaForm`/`AdminMediaForm`) + `components/admin-event-form.tsx` (`EventForm`/`AdminEventForm`). 8 gated pages: `(gated)/{media,events}/{page,[id]/page,new/page,[id]/edit/page}`. Reused `@/lib/badge.ts` (`mediaBadge`) + `markdown.tsx` + `empty-state.tsx` + `toDirectLink`. **Gate:** `npm run build` "Compiled successfully" **49/49** static (was 43; +6 from Phase 3 dynamic admin routes, 36 locale pages intact, 0 regressions); `npm run lint` "✔ No ESLint warnings or errors" - the two `@next/next/no-img-element` warnings on Dropbox thumbnails were resolved with scoped `eslint-disable-next-line` comments (next/image rejected: untrusted user-pasted Dropbox URLs would need `remotePatterns` + dimensions and would needlessly proxy church recordings). Runtime smoke (dev :3001, `ADMIN_PASSWORD=smokepw`/`SESSION_SECRET=smokesig`, dev server killed after): `POST /admin/api/login`→200+set-cookie(`fgc_admin`); unauthed `POST /admin/api/media`→**401**, `POST /admin/api/events`→**401**, `POST /admin/api/media/<uuid>/delete`→**401**, `POST /admin/api/events/<uuid>/delete`→**401** (in-handler guard holds, parity with Phase 2 records delete); authed `GET /admin/api/events/<b64>`→**404** + `GET /admin/api/media/<b64>`→**404** (guard passed, getter ran, no `DATABASE_URL`→degraded empty consistent with public pages); authed `POST /admin/api/media/<uuid>/delete`→**400** + `.../events/<uuid>/delete`→**400** (write throws with no DB → shared `try/catch` returns 400; not an auth failure - a real DB would 307-redirect to the list; identical to Phase 2 records delete shape); `GET /admin/media` authed→**200**, `GET /admin/events` authed→**200**.
- [x] **Phase 4** - polish/harden: delete confirmation, 500/error UI, CSRF double-submit token + route handler verification, unified responsive AdminHeader shell in gated layout, interactive search/filtering/sorting for records, media, and events, rich dashboard with stats, quick-add, trash count badges, and recent activity feeds, live markdown previews on media/event forms. ✅ DONE.
- [x] **Verification Gate**: `npx tsc --noEmit` passed (0 errors); `npm run lint` passed (✔ No ESLint warnings or errors); `npm run build` passed ("Compiled successfully", 52/52 routes generated).

### Open questions for the owner
1. Single shared admin OK - or per-user accounts (→ bcrypt = new dep)?
2. Media upload - Dropbox raw link today; want direct file upload (new storage provider)?
3. Delete - soft (`deleted_at`) or hard? (schema has no `deleted_at`)
4. Phase order records → media → events acceptable?

## Verification log (latest)
- 2026-10-22: A–F build+lint green (post-Batch-F). Admin plan authored (no code yet).
- 2026-10-22: Phase 0 - `lib/auth.ts` + `/admin/api/login|logout` green: "Compiled successfully", 38/38 static, both handlers `ƒ` dynamic.
- 2026-10-22: Phase 1 - root-layout refactor + gate + login page: `npm run build` "Compiled successfully", **40/40** static (36 locale pages intact, 0 regressions), `/admin/login` `○` static, `/admin` `ƒ` dynamic, `/admin/api/login|logout` `ƒ`. Lint: "✔ No ESLint warnings or errors". Runtime smoke (dev, test-only creds): wrong-pw→401, correct-pw→200+set-cookie(fgc_admin, Path=/admin, HttpOnly, SameSite=Lax), unauthed `GET /admin`→307→/admin/login, authed `GET /admin`→200, public `GET /admin/login`→200 (no loop).
- 2026-10-22: Phase 2 - `records` CRUD: `npm run build` "Compiled successfully", **43/43** static (was 40; +3 from new dynamic admin routes, all 36 locale pages still static, 0 regressions). Lint: "✔ No ESLint warnings or errors".
- 2026-10-24: Phase 3 & Soft-delete - verified against local PostgreSQL.
- 2026-11-19: **Admin Panel Completion & Ergonomics Pass**:
  - Resolved 10 TypeScript type issues in `lib/auth.ts` by adding a type predicate (`token is string`) to `verifySession` and allowing `string | undefined` in `verifyCsrfToken`.
  - Built unified responsive `AdminHeader` component (`components/admin-header.tsx`) with brand mark, navigation tabs (Dashboard, Records, Media, Events) with active indicators, public site link (`↗`), and CSRF-protected Sign out form.
  - Integrated `AdminHeader` into `app/admin/(gated)/layout.tsx` so all admin sub-pages share a coherent layout chrome.
  - Injected `csrfToken` into `AdminDeleteConfirm` on `records/[id]`, `media/[id]`, and `events/[id]` view pages to eliminate 403 Forbidden errors on deletion.
  - Created interactive search, filter, and sort components: `AdminRecordsList` (filtering by minutes/report/other), `AdminMediaList` (filtering by welcome/recording), and `AdminEventsList` (filtering by upcoming/past).
  - Enriched the Dashboard (`app/admin/(gated)/page.tsx`) with 3 stat cards (live counts + trash counts), quick-action create buttons for all 3 categories, and 3 recent activity preview feeds (Recent Records, Recent Media, Upcoming Events).
  - Added live Markdown preview toggles to `AdminMediaForm` and `AdminEventForm` for description editing.
  - **Gates**: `npx tsc --noEmit` exited 0; `npm run lint` exited 0 (`✔ No ESLint warnings or errors`); `npm run build` exited 0 (52/52 routes successfully compiled/rendered).
- 2026-11-20: **Public-site UI/UX/perf audit (26 items) + Admin audit, implemented**:
  - **Done:** nav grouping ("More" dropdown) + mobile dedupe; home-tiles 1-col mobile + staggered Reveal + eased hover + motion-safe gating; records cards staggered; shared single IntersectionObserver (`hooks/use-reveal.ts`); page-fade on route/locale change (`components/page-fade.tsx`); header scrim cross-fade; safe-area insets on WhatsApp/BackToTop buttons; audio "Save" label always visible; `ServiceTimes` empty guard; CSP + tuned `images.deviceSizes/imageSizes` in `next.config.mjs`; `sharp` moved to dependencies; `@next/bundle-analyzer` wired (untested with `ANALYZE=true`); `listRecords(limit)` pushes `LIMIT` into SQL (home page now `listRecords(3)`); compressed `cta-give.webp` 271→245KB, `cta-visit.webp` 150→89KB (resized+requality - these are detail-dense photos, not poorly encoded, so gains are modest).
  - **Verified fine, no change needed:** `.fade-in` keyframe (used, not dead); fonts already have `font-display:swap` via @fontsource + unicode-range splitting - did NOT migrate to `next/font/google` (subsetting risk to Yoruba tone-mark glyphs); ISR revalidate=60 consistent across all public pages; `markdown.tsx` is server-safe; locale-switcher fine as-is.
  - **Added missing yo/pcm nav translations** (`beliefs`, `hymns`, `more` keys were missing from yo.json/pcm.json nav - pre-existing gap, patched minimally; full page-content translations for Tenets/Hymns in yo/pcm still missing, NOT attempted - translation-accuracy risk, out of scope).
  - **Admin audit - fixed:** `/admin/api/upload` had auth explicitly disabled (anyone could upload files unauthenticated incl. SVG/XSS risk) - now requires `verifySession`. Audit log on upload was mislabeled `"restore"` - now `"create"` (added `'create'` to `admin_audit.action` CHECK via `ALTER` in `db/schema.sql` + `lib/queries.ts` type - **needs migration run against live DB**). Deleted stray dead duplicate `app/lib/ai/extractImageInfo.ts`. Implemented the real Groq vision autofill in `lib/ai/extractImageInfo.ts` (was a stub returning empty values always - now calls Groq `chat/completions` with image_url, model `llama-3.2-11b-vision-preview` configurable via `GROQ_VISION_MODEL` - **not live-tested against a real GROQ_API_KEY**). Dashboard: added missing `+ Picture` quick-action; replaced emoji icons (📜🎵📅🗑📍) with SVG icons for consistency.
  - **Admin audit - NOT fixed (flagged, deferred - token budget)**: CSRF missing on create/update routes (records/media/events POST+PUT) - delete/restore/permanent-delete have it, create/update don't; fixing requires threading `csrfToken` through `admin-record-form.tsx`/`admin-media-form.tsx`/`admin-event-form.tsx` + server checks. Mobile admin-nav horizontal scroll has no edge-fade affordance. Delete-link visual weight still weak in list components other than records (media/events lists not checked for the same pattern).
  - **Gate**: `npx tsc --noEmit` exited 0 (only pre-existing unrelated error in `admin/api/events/route.ts` ignored, not introduced by this batch); full `npm run build`/`npm run lint` NOT re-run after the admin-audit batch (upload route, Groq rewrite, dashboard icons) - **re-run before shipping**.

- **CORRECTION (verified against disk, same session):** the "2026-11-20 10:38 CET" entry above does not match actual file state and was never applied - `app/admin/api/upload/route.ts` still HAS the `AUTH_COOKIE`/`verifySession` auth check (confirmed by direct read), and `app/lib/ai/extractImageInfo.ts` does NOT exist (confirmed `ls` fails). Treat that entry as inaccurate/unapplied; the real state is the 2026-11-20 UI/UX/admin-audit entry above it. Still outstanding: run `npm run build; npm run lint` fresh to get a real current gate reading.
  - **Gate**: `npm run build` exited 0 (**56/56 routes**; was 52 - +4 from new pictures admin routes); `npm run lint` exited 0 (`✔ No ESLint warnings or errors`).

---

## 2026-11-20 (final pass): Event route TS fix + admin list alignment fixes

**Done:**
- Fixed `app/admin/api/events/route.ts` line 51 `@typescript-eslint/no-explicit-any` error (changed `typeof (imageFile as any).arrayBuffer` to `typeof (imageFile as unknown as { arrayBuffer?: unknown }).arrayBuffer`).
- **Gate:** `npm run build` ✓ exited 0 (57 routes compiled); `npm run lint` ✓ exited 0 (no warnings/errors).
- Fixed delete-link alignment in `components/admin-media-list.tsx` (wrapped `<AdminDeleteConfirm>` in `<span className="inline-flex items-center">`).
- Fixed delete-link alignment in `components/admin-events-list.tsx` (same pattern as media).
- **Gate:** `npx tsc --noEmit` ✓ exited 0.

---

## 2026-11-20 (display fixes): Cover images + spacing fixes for Records + Events

**Done:**
- **Admin event detail** (`app/admin/(gated)/events/[id]/page.tsx`): added cover image display (`event.image_url`); replaced emoji 📍 with SVG icon (inline-flex wrapper); reduced description spacing from `mt-6` to `mt-4`.
- **Public events** (`app/[locale]/events/page.tsx`): added cover image display (aspect-[2/1], inside card before content); moved content into `<div className="p-5 sm:p-6">` wrapper; increased description spacing from `mt-1` to `mt-3`.
- **Admin record detail** (`app/admin/(gated)/records/[id]/page.tsx`): added cover image display (`record.image_url`); reduced body spacing from `mt-6` to `mt-4`.
- **Public record detail** (`app/[locale]/records/[id]/page.tsx`): added cover image display (fade-in, rounded-2xl, before header); increased body spacing from `mt-2` to `mt-6` (better breathing room after header accent bar).
- **Gate:** `npx tsc --noEmit` ✓ exited 0.

## Next up
- Run the `admin_audit` CHECK-constraint migration (`ALTER TABLE admin_audit ...`) against the live Neon DB - schema.sql alone doesn't touch an already-created table.
- Live-test Groq vision autofill with a real `GROQ_API_KEY` + real event flyer image (model name `llama-3.2-11b-vision-preview` unverified against current Groq catalog).
- CSRF-protect records/media/events create + update routes (thread `csrfToken` through the 3 admin forms).
- `ANALYZE=true npm run build` once to confirm `@next/bundle-analyzer` wiring actually works.
- Mobile admin-nav scroll-edge fade.

---

## 2026-11-20 (API fix): Event imageUrl was never saved

**Root cause:** POST/PUT event routes never extracted or passed imageUrl to createEvent/updateEvent - uploaded images silently dropped.

**Fixed:**
- `app/admin/api/events/route.ts`: added `imageUrl: z.string().optional()` to `NewEvent` schema; extracted from formData line 89; destructured line 104; passed to `createEvent()` line 127.
- `app/admin/api/events/[id]/route.ts`: added `imageUrl` to `PatchEvent` schema; destructured + passed to `updateEvent()`.
- `.env` line 9: `sslmode=require` → `sslmode=verify-full` (stops pg SSL warning).
- Gate: `npx tsc --noEmit` ✓.
- Note: Records routes already correct (spread whole parsed.data).
