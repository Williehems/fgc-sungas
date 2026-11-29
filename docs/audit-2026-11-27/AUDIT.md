# FGC Sungas — Full Product Audit

**Date:** 27 Nov 2026 · **Scope:** public site, admin panel, API, content workflow, framework/SEO
**Method:** headless-Chrome tour of 13 routes × 3 viewports (375 / 768 / 1440) with console + network capture, contrast/tap-target/form-label heuristics, a real admin session exercising create → delete → restore → purge against the live Neon DB, plus a static review of `app/`, `components/`, `lib/`, `db/`.
**Note:** `[verified]` = reproduced in the browser or against HTTP; `[code]` = confirmed by reading source.

---

## 1. Verdict

The public site is genuinely good-looking and structurally sound: no horizontal overflow at any tested width, one `h1` per page, no missing `alt`, focus rings and reduced-motion handled, ISR everywhere. The risk is not visual — it is **configuration and content-pipeline correctness**:

- Every absolute URL the site emits (canonical, OG, sitemap, robots, JSON-LD) currently points at `http://localhost:3100`. One missing env var ships that to production.
- Two admin **edit** screens silently destroy data they are supposed to preserve (cover image, audio link).
- `/admin/pictures` returns **500**, so picture management is unreachable.

Four fixes are already in the working tree from the earlier session: dev CSP `unsafe-eval`, Maps `frame-src`, header breakpoint at `xl`, `/contact` in the More menu.

---

## 2. P0 — fix before launch

| # | Location | Issue | Evidence | Fix |
|---|---|---|---|---|
| 1 | `lib/site-url.ts:10-13` | `NEXT_PUBLIC_SITE_URL` is unset in `.env` and `.env.local`, so every absolute URL falls back to `http://localhost:3100` | `[verified]` `/en/about` → `canonical="http://localhost:3100/en/about"`; `robots.txt` → `Host: http://localhost:3100`; all 30 sitemap URLs → localhost | Throw in production when unset, add the var to `.env.example`, set it per environment (also: `NEXT_PUBLIC_VERCEL_URL` on line 10 is not a real Vercel var — use `VERCEL_URL`) |
| 2 | `app/admin/(gated)/pictures/page.tsx:72` | Server Component passes `onUpload={() => location.reload()}` to a client component → RSC serialization throws, route 500s | `[verified]` `GET /admin/pictures` → 500; gallery + trash unreachable, so picture delete/restore can never be exercised | Drop the prop (the component already gets `data.url`) or wrap upload in a client component and `router.refresh()` there |
| 3 | `app/admin/(gated)/media/[id]/edit/page.tsx:33` + `lib/queries.ts:362` | Page reads `data.mediaUrl`, `GET /admin/api/media/[id]` returns the raw row (`media_url`) → field loads empty → PUT stores `null` | `[code]` `updateMedia` uses `mediaUrl \|\| null`; every edit of any recording blanks its audio link | Map `media_url` → `mediaUrl` in the edit loader (or normalize in the GET route) |
| 4 | `app/admin/(gated)/records/[id]/edit/page.tsx:26-39` (same in `events/[id]/edit/page.tsx:25-40`) | Form state omits `imageUrl`, PUT sends nothing, `updateRecord`/`updateEvent` write `imageUrl \|\| null` | `[code]` `lib/queries.ts:286`, `:454` | Add `imageUrl: data.image_url ?? ""` to the loader state |
| 5 | `app/layout.tsx:85` | `<html lang="en">` is hardcoded in the single root layout; `[locale]` is a nested layout and cannot override it | `[verified]` `/yo` serves `lang="en"` | Split into route-group root layouts (`(site)` owns `<html lang={locale}>`, admin owns `lang="en"`), or set `document.documentElement.lang` early in the locale layout |
| 6 | `messages/yo.json`, `messages/pcm.json` | 28 keys missing in both vs `en` (106 leaves); `deepMerge` silently substitutes English | `[verified]` `/yo` home renders "Hello and welcome", "There is room for you here", "Come and see" in English (see `docs/audit-2026-11-27/yo-locale.jpg`); `/yo/tenets` is 100 % English (`lib/tenets.ts` has zero `yo:`/`pcm:`) | Backfill `home.*`, `visit.*`, `tenets.*`, `hymns.*`; add a Jest key-parity test; mark untranslated pages with a fallback banner until done |

![Yoruba home — mid-page content still English](docs/audit-2026-11-27/yo-locale.jpg)

---

## 3. P1 — security, correctness, UX blockers

| Area | Finding | Fix |
|---|---|---|
| Upload security | `/admin/api/upload` is the only mutating route **without CSRF**; trusts client `file.type` incl. `image/svg+xml`; derives extension from `file.name` → an `.html`/`.svg` upload is served same-origin and can script the admin session | Verify CSRF; rasterize/deny SVG; derive extension from sniffed MIME; cap pixels; serve with `Content-Disposition` or from a bucket |
| Upload storage | Files written to `public/uploads` at request time; on the Vercel/Neon target that directory is read-only/ephemeral → 500 in prod, untracked garbage in dev (6 stale copies, 1.7 MB already) | Object storage (Blob/S3/R2) + delete object on permanent delete |
| Secrets | `.env` (admin password, session secret, DB URL, Groq key) is **not gitignored** (`git check-ignore .env` → no match) | Add `.env` to `.gitignore` (`!.env.example`); rotate the four values |
| Login limiting | Rate limiter keys on leftmost `X-Forwarded-For` (client-spoofable) and never evicts entries | Trust platform IP, expire buckets, add per-credential backoff |
| SEO canonical | `records/[id]` `generateMetadata` returns only `title`, inheriting the layout canonical → every record claims to be `/en` | Return per-record `alternates.canonical` + `languages` |
| SEO OG | Subpage `openGraph` **replaces** (not merges) the layout block → `/en/about` and 8 other pages ship no `og:image` | `[verified]` `og:image` absent on `/en/about` — central `buildPageMetadata()` helper |
| Crawl surface | `robots.ts` allows everything; `/admin/login` inherits indexable metadata | `disallow: ["/admin/", "/api/"]` + `robots: { index:false }` on admin |
| Error UX | No `error.tsx` / `global-error.tsx`; a render throw shows Next's raw page | Add locale-aware error boundary with retry + nav |
| Skip link | Header's first tab stop targets `#main-content`; no such id exists | `[verified]` — add `id="main-content" tabIndex={-1}` to `<main>` in `app/[locale]/layout.tsx:91` |
| 404 | Unknown URLs render the unstyled Next default (no header, no way back) | `[verified]` see screenshot — add root + locale `not-found.tsx` |
| Cache freshness | Public pages are ISR 60 s and no `revalidatePath` is ever called | Revalidate affected paths after each mutation |
| Session parsing | `timingSafeEqual` on a malformed cookie signature throws `RangeError` → 500 instead of redirect | Length/regex guard before compare |
| Redirect status | `redirect()` in route handlers answers **307** on form POSTs (delete/restore) → refresh re-submits | Return `NextResponse.redirect(url, 303)` |
| Silent no-ops | `UPDATE ... WHERE deleted_at IS NULL` always returns `200 {ok:true}` even for 0 rows | `RETURNING id` + 404/409 |

![Contact page: placeholder card, no form, no email/phone](docs/audit-2026-11-27/contact.jpg)

**Content defect:** `/en/contact` says *"Have a question, a prayer request… reach out"* but the "Reach Us" card reads **"More contact details are coming soon."** and no contact form, mailto, tel or WhatsApp deep link exists on the page. This is the one page whose entire job is conversion and it has no destination.

---

## 4. UI / UX findings

### Accessibility contrast (measured, WCAG AA)

| Token | Where | Ratio | Needs |
|---|---|---|---|
| `brand-red #EE3B41` on white | eyebrows, "Read more", inline links, `text-accent` | **3.93:1** | 4.5 |
| white on `brand-red` | every CTA button ("Plan a visit", "More about us") | **3.93:1** | 4.5 |
| `gold #F2A646` tile, "Read more" | home tiles | **4.28:1** | 4.5 |
| tenets step number in gold chip | `/tenets` rows 10-22 | **2.04:1** | 4.5 |

`accent.dark #C82D33` already in the palette scores 5.41:1 — use it for red *text*, and darken the red *button* fill to ~`#D22F35` (4.6:1) so white labels pass. White-on-photo headlines are fine (3:1 applies to large text and the overlay is doing the work).

### Other UI issues

- **Tap targets:** inline "Plan a visit →" / "Read more →" links measure 99×16 px — under the 24 px minimum.
- **Footer headings:** the accent band renders the hero line ("You are welcome here") as an `<h2>` on *every* page and three more `<h2>` columns follow — duplicates the site's H1 text and dilutes page structure.
- **Admin mobile:** filter chips clip at 390 px — "Past (1…" and "↑ Earliest" are cut (see screenshot); the tab strip scrolls with no edge fade.
- **Admin consistency:** light forms inside a dark admin chrome; `🗑` emoji sits next to SVG icons on Events; "Pictures" dashboard card links to the 500 page and "+ Add" goes to `/admin/pictures/new` which doesn't exist.
- **Dashboard** claims "Pictures 1 item" while the gallery is unreachable — states disagree.
- **Route changes** don't move focus or announce the new page (focus stays on the nav link); combined with the dead skip link this breaks keyboard flow end-to-end.
- **No loading states:** DB-backed pages have no `loading.tsx`/Suspense; on a slow Nigerian mobile connection a tap looks ignored until the query returns.

![Admin events at 390px — chips clipped, emoji icon](docs/audit-2026-11-27/admin-mobile.jpg)

---

## 5. Admin workflow (exercised end-to-end)

| Flow | Result | Notes |
|---|---|---|
| Login | ✅ | wrong password → "Invalid credentials" (401); correct → `/admin` |
| Create event | ✅ | 201 → client redirect to detail in ~3.1 s (Neon cold start makes it feel slow) |
| Soft delete | ✅ | confirm dialog (focus-trapped, Escape, backdrop) → row leaves list, lands on `?trashed=` |
| Restore from trash | ✅ | lands `/admin/events?restored=true` |
| Delete forever | ✅ | confirm dialog → row gone |
| **Edit media** | ❌ | saving any field blanks `media_url` (P0 #3) |
| **Edit record / event** | ❌ | saving any field blanks the cover image (P0 #4) |
| **Pictures** | ❌ | `/admin/pictures` 500 — upload/delete/restore unusable (P0 #2) |
| Bulk operations | ✖ | none — one row at a time |
| Draft / publish / schedule | ✖ | no draft state; everything is live immediately (and up to 60 s stale) |
| Pagination | ✖ | `listRecords()`/`listAllMedia()`/`listAllEvents()` are unbounded; dashboard runs 8 parallel full-table queries |

### Test-session side effects (disclosure)

Exercising the flow created and purged three throwaway rows (`AUDIT TEST EVENT`, `AUDIT RESTORE TEST`, `AUDIT TIMING TEST`) — all gone. During cleanup, one pre-existing row was purged by mistake: `5d0217f6-39ba-4eee-805c-46b60fc6cffc` *"THE KING IS BORN (carol service)"*. It has been re-inserted with its original id, all three title locales, `event_date` (2026-11-20 16:45 UTC), `location` and `created_at`. `admin_audit` still contains the `delete`/`permanent_delete` entries produced by the test — left intact on purpose (an audit log that can be silently edited is not an audit log); delete those rows only if you want a clean history.

Missing workflow affordances worth adding: "Save & add another", unsaved-changes guard, per-field validation messages (zod issues are flattened into raw JSON in `detail`), duplicate/undo for create, and a translation-status column (EN ✅ / YO ⚠️ / PCM ⚠️) so editors can see what is untranslated.

---

## 6. Framework / architecture

- **Good:** App Router + `next-intl` routing, ISR `revalidate = 60`, `force-dynamic` on the admin gate, zod validation, soft-delete model, security headers (CSP, nosniff, DENY framing, referrer policy), `next/image` with tuned `deviceSizes`, `sharp` in dependencies, single shared `IntersectionObserver` for reveals.
- **Debt:** 5 font families via CSS imports (no `next/font` preload → hero LCP font discovered late); icon declared as a 512² JPEG plus `favicon.ico` with no `apple-touch-icon`/`manifest`/`theme-color`; sitemap lacks `x-default`, uses `new Date()` as `lastModified` and omits records; `middleware.ts` deliberately excludes `/admin`, so gating relies on the `(gated)` layout + per-route checks (a new page outside the group is public by default); `/api/events` re-exports an admin route whose cookie is scoped `path=/admin` and can never authenticate — dead surface; pictures list falls back to scanning `public/uploads` with synthetic non-UUID ids that can never be deleted.
- **Bundle:** 6 JS chunks on the home route (dev), no obvious client-component sprawl; `Markdown` and the audio player are the only heavy client islands. Production size should be measured with `next build && next start` (dev server can't give honest numbers).

---

## 7. Recommended roadmap

**Ship this week (≈1 day of work, all P0):**
1. `NEXT_PUBLIC_SITE_URL` + fail-fast in production.
2. Fix `/admin/pictures` (remove the function prop).
3. Fix media edit (`media_url` mapping) and record/event edit (`imageUrl` in state).
4. `lang={locale}` per root layout.
5. `.env` in `.gitignore` + rotate secrets.
6. `robots` disallow + admin `noindex`, skip-link id, `error.tsx`.

**Next 1–2 weeks:**
- Backfill the 28 translation keys; extract the remaining hardcoded English (`Weekly Gatherings`, `Featured`, audio player ARIA labels, "Skip to main content").
- Contrast pass: red *text* → `accent.dark`, darken CTA red, fix gold-chip numerals.
- Contact page: real email/phone/WhatsApp + a form (with moderation) — currently a dead end.
- `revalidatePath` after mutations; `loading.tsx` skeletons; admin list pagination; admin mobile chip overflow.
- Upload hardening + object storage; hash-dedupe and `sharp` resizing for pictures.

**Next month:**
- `buildPageMetadata()` helper (OG images on every subpage), sitemap with `x-default` + records, `apple-touch-icon`/manifest/theme-color.
- Replace the 5-font stack with `next/font/local` (2 Poppins weights + 2 variable faces) to fix LCP.
- Public photo gallery (pictures already exist in the DB and admin — there is simply no page consuming them).

---

## 8. New features worth building (ranked by value ÷ effort)

1. **Public photo gallery** — data + admin CRUD already exist; a `/[locale]/gallery` page with a lightbox is days of work, not weeks, and gives the site its missing visual proof of community.
2. **Sermon library 2.0** — podcast RSS (Apple/Spotify), series grouping, transcripts, full-text search, "continue listening" — the media table already stores recordings; RSS is the cheapest distribution win.
3. **Add-to-calendar + recurring events** — `.ics` download and "every Sunday 8:00" rules; the events model is one table away.
4. **Contact & prayer request form** — with a moderation queue in admin and email/WhatsApp routing; converts the current dead-end page into the church's intake channel.
5. **Online giving** — Paystack/Flutterwave checkout with a giving page, purpose selection (tithe/offering/building) and a receipt; the site currently asks people to "plan a visit" but never to give online.
6. **WhatsApp / newsletter opt-in** — low-bandwidth channel Nigerian congregations actually use; store consent + broadcast from admin.
7. **Live stream page** — YouTube/Facebook embed + "starts in" countdown, surfaced in the header on service days.
8. **Site search** — records, events, hymns in one index; the archive is small enough to do client-side first.
9. **Translation workflow** — per-row translation status, "copy English → edit" button, and a stale-translation badge; makes the trilingual promise sustainable.
10. **PWA + offline** — installable app shell, cached home/service times; a large share of visitors are on metered mobile data.

---

## 9. Evidence index

| File | Shows |
|---|---|
| `docs/audit-2026-11-27/404-default.jpg` | unstyled Next 404 |
| `docs/audit-2026-11-27/contact.jpg` | contact placeholder + no form |
| `docs/audit-2026-11-27/yo-locale.jpg` | Yoruba page with English body sections |
| `docs/audit-2026-11-27/admin-dashboard.jpg` | dashboard state ("Pictures 1 item") |
| `docs/audit-2026-11-27/admin-mobile.jpg` | clipped filter chips at 390 px |

Raw run data: 39 route/viewport records with console + network errors, contrast ratios and tap-target measurements (`public-audit.json`, temp dir of the audit session).
