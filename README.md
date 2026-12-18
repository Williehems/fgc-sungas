# Foursquare Gospel Church, 8th Kadiri Street

A trilingual (English · Yorùbá · Pidgin) Next.js 16 website for the Foursquare
Gospel Church congregation at 8th Kadiri Street, Bariga, Shomolu, Lagos.
Built for speed, accessibility, and a tight deploy cycle on Vercel.

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-000000?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![TailwindCSS](https://img.shields.io/badge/Tailwind-3.4.1-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

## Stack

| Concern | Tech |
|---|---|
| Framework | Next.js 16.4.6 (App Router) |
| Types | TypeScript 5 (strict) |
| Styles | TailwindCSS 3.4.1, hand-rolled (no component kit) |
| i18n | next-intl 4 · locales `en`, `yo`, `pcm` · English fallback via deep-merge |
| DB | PostgreSQL (Neon) via `node-postgres`, parameterized queries |
| Fonts | `@fontsource-variable` (Noto Sans/Serif, Playfair Display) + `@fontsource/poppins` |
| Deploy | Vercel (serverless; run migrations manually) |

## Development

```bash
# 1. Install (requires Node 20+)
npm install

# 2. Copy env, then fill in real values
cp .env.example .env.local

# 3. Run dev server -> http://localhost:3000
npm run dev
```

### Local environment (`cp .env.example .env.local`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon pooled Postgres connection string (pgcrypto enabled) |
| `ADMIN_PASSWORD` | Shared password for the `/admin` gate (Phase 4) |
| `SESSION_SECRET` | Random string signing the admin session cookie |
| `GROQ_API_KEY` | Powers AI translation (Llama 3.3) + Whisper transcription (Phase 4) |
| `NEXT_PUBLIC_SITE_URL` | Production origin, set this on Railway |

Local dev works without a database: every content query degrades to `[]`, and
the site renders its intentional empty states.

## Database

Schema lives in [`db/schema.sql`](db/schema.sql) (idempotent, safe to re-run).

```bash
npm run migrate   # applies db/schema.sql to DATABASE_URL
```

Migrations run automatically on Railway via the pre-deploy command in
`railway.toml`. Locally (and on any host without a pre-deploy step) run the
above before the first deploy and after every schema change.

## Project layout

```
.
├── app/[locale]/          # App Router pages, locale-prefixed (en/yo/pcm)
│   ├── about/             contact/  events/   records/[id]/  ...
│   ├── layout.tsx          # root layout, fonts, SEO defaults, JSON-LD
│   └── not-found.tsx       # English-only 404 (by design)
├── components/             # hero, footer, nav, markdown, map, audio, ...
├── lib/                    # site-config, db, queries, dates, i18n-content, tenets, ...
├── i18n/                   # routing (locales), navigation, request (deep-merge fallback)
├── messages/               # en.json, yo.json, pcm.json
├── db/schema.sql           # idempotent Postgres schema
├── scripts/migrate.mjs     # migration runner
├── next.config.mjs         # Next.js config
└── tailwind.config.ts      # Tailwind (My Religion theme: slate bands + accent red)
```

## Conventions

- **Images**, all local in `/public`; no remote-image allowlist needed.
- **Fonts**, `@fontsource` ships `font-display: swap`; a `<link rel=preconnect>`
  to the jsdelivr CDN is emitted from the root layout.
- **Revalidation**, public content revalidates every 60s.
- **Reveal**, hand-rolled IntersectionObserver (`.reveal`), gated on
  `prefers-reduced-motion`.
- **Security**, baseline headers (`X-Frame-Options`, `nosniff`, HSTS,
  `Referrer-Policy`) via `next.config.mjs`; external `target="_blank"` links use
  `rel="noopener noreferrer"`. A strict CSP is deferred to Phase 4 (the Google
  Maps embed needs a `frame-src` allowlist).
- **Local dev domain**, `localhost:3100` (see `lib/site-url.ts`).

## Deploy (Railway)

The app is a plain Next.js server, so Railway runs it as a long-lived Node
service (`next start`), with none of Vercel's serverless limits.
[`railway.toml`](railway.toml) sets the build/start commands, the
`/api/health` healthcheck and a pre-deploy `npm run migrate` (so schema changes
ship with the release; if the plan has no pre-deploy step, run `npm run migrate`
once by hand instead).

1. **Export the Vercel environment first** (in the project directory, once
   `vercel login` and `vercel link` are done):
   `vercel env pull .env.production.local`
2. Create a Railway project from the GitHub repo.
3. Copy every variable into the Railway service: `DATABASE_URL` (the same Neon
   URL works; Railway's own Postgres plugin is an alternative), `ADMIN_PASSWORD`,
   `SESSION_SECRET`, `GROQ_API_KEY`, `NEXT_PUBLIC_SITE_URL` and
   `BLOB_READ_WRITE_TOKEN` (see Uploads below).
4. Set `NEXT_PUBLIC_SITE_URL` to the final public origin (the custom domain,
   e.g. `https://fgcsungas.org`). Canonicals, Open Graph tags, the sitemap and
   the JSON-LD all derive from it, and the app refuses to run in production
   without it.
5. Add the custom domain in the Railway service settings and create the DNS
   records Railway shows at your domain registrar. Railway terminates TLS.
6. Once the domain answers, remove the old Vercel project (or keep it as a
   redirect) so the two hosts cannot disagree.

Railway injects `PORT`; `next start` picks it up, so no extra config is needed.

### Uploads (Vercel Blob)

Uploads from `/admin` (pictures, PDFs, audio) are stored in Vercel Blob, which
keeps working from Railway - but only through a long-lived token.

1. Vercel dashboard, Storage, Create, Blob. Choose **Public** access. The public
   pages serve these files by URL, and Vercel does not allow changing a store's
   access mode after it is created, so a private store cannot be used here.
2. Create a read-write token for the store and set it as
   `BLOB_READ_WRITE_TOKEN` on Railway. The OIDC shortcut (`BLOB_STORE_ID` plus
   per-request `x-vercel-oidc-token`) only exists on Vercel itself.
3. Redeploy, then upload once from `/admin/pictures` to confirm.

### Third-party file hosting

Uploading is optional. `/admin/media` has a free-text media URL, and the image
picker on records and events has a "Paste custom URL" mode, so large files can
live on Internet Archive or Dropbox and the site only stores the link. The CSP
allows `archive.org`, `*.archive.org` and Dropbox for audio playback.

Sermon videos use the same idea. A record has an optional **Sermon Video URL**
field (`/admin/records`, new or edit). Paste the direct file link, for example
`https://archive.org/download/<identifier>/<file>.mp4`, and the public record
page renders a native player. Only http and https links are accepted, and an
empty field means the record has no video. Vercel's 4.5 MB request limit is not
a problem here because the file stays on Internet Archive.

## License

Source-available for the FGC congregation. No license attached, feel free to
fork the structure for another congregation's site.
