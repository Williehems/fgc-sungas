# Custom domain plan, held until there is budget

Status: deferred by Williams on 2026-12-09 ("wait and buy a real domain").
Nothing in this file has been applied. It is the plan to run when a domain is
available.

## Why the current address fails for some visitors

The site itself is healthy. The `*.vercel.app` name resolves to edge addresses
that at least one Nigerian mobile carrier drops. Measured on 2026-12-09 from a
PC tethered to a phone hotspot on that carrier:

| Target | Result |
| --- | --- |
| `https://fgc-sungas.vercel.app/en` pinned to `64.29.17.67` | `000`, 20 s timeout |
| `https://fgc-sungas.vercel.app/en` pinned to `216.198.79.131` | timeout, same ranges |
| `ping 64.29.17.67` | 100 percent packet loss at every size |
| `https://fgc-sungas.vercel.app/en` pinned to `76.76.21.21` | `200` in 1.4 s |
| pinned to `76.76.21.61` and `76.76.21.98` | `200` |
| pinned to `216.150.16.193` and `216.150.1.193` | `200` |
| pinned to `66.33.60.66` (`cname.vercel-dns.com`) | `200` |
| `hyperui.vercel.app`, a different project | fails the same way, so the block is on the ranges, not on this app |
| `vercel.com`, `nextjs.org`, `google.com` | `200`, so the carrier is not dropping Vercel the company |

The same addresses return `200` from check-host nodes in Brazil, Switzerland,
Germany, Iran, Singapore and Slovenia:
https://check-host.net/check-report/5dfc619bka5a

Conclusion: DNS must resolve the site to a range that carrier reaches. That
means a domain we control. No app change is needed beyond one environment
variable, `NEXT_PUBLIC_SITE_URL` (`lib/site-url.ts:40`).

## Options, cheapest first

1. Ask Foursquare Gospel Church in Nigeria for a subdomain. The national body
   runs `https://foursquare.org.ng` (page title `Foursquare Gospel Church in
   Nigeria - Home`, `A 209.42.19.167`, HTTP 200 from this carrier on
   2026-12-09). A name such as `sungas.foursquare.org.ng` costs nothing, looks
   like a church address, and needs one DNS record from their web team plus
   Vercel domain verification. This is the best fit if HQ will cooperate.
2. Buy a domain. The only path that needs nobody else's permission. Price is
   not recorded here because no registrar was checked.

Free subdomain services (DuckDNS, is-a.dev, eu.org) were considered and are not
the recommendation: a subdomain is normally attached to Vercel with a CNAME to
`<project>.vercel-dns-017.com`, and that target resolves into the blocked
ranges. They only become workable if Vercel accepts a plain A record to
`76.76.21.21`.

## Steps once a domain exists

1. Add the domain in the Vercel dashboard: project, Settings, Domains, Add
   Existing. Note the exact records Vercel shows.
2. At the DNS provider, point the name at a reachable Vercel address:
   - Preferred: `A` record to `76.76.21.21` for the apex, or for the subdomain
     if Vercel accepts an A record on it.
   - Acceptable: `A` to `216.150.16.193`.
   - Avoid: a CNAME to `*.vercel-dns-017.com`, which lands on `64.29.17.x` and
     `216.198.79.x`, the blocked ranges.
3. Wait for Vercel to show the domain as valid and the certificate as issued.
   If it stays invalid, add the `TXT` record Vercel asks for at `_vercel` on the
   apex.
4. Set the production environment variable `NEXT_PUBLIC_SITE_URL` to the new
   origin, for example `https://sungas.foursquare.org.ng`, then redeploy. This
   moves the canonical URLs, sitemap and Open Graph tags; it does not move the
   database or the blob storage.
5. Keep the old address working for people it already works for. Either leave
   both attached, or add a host-based redirect from `fgc-sungas.vercel.app` to
   the new origin in `next.config` so search engines see one site.
6. Update every place the URL is written down: `progress.md`, `README.md`, the
   carol flyer, the WhatsApp status, any QR code.

## Verification gate, run from the phone on mobile data

The PC is not the test, because the PC uses a hosts pin to `76.76.21.21`.
Success looks like:

- the new address opens on the phone with mobile data on
- `/en`, `/yo`, `/pcm`, `/en/hymns` and `/admin/login` all load
- `https` shows a valid certificate with no warning
- `View source` shows `og:url` and the canonical link on the new origin
- the old `*.vercel.app` address still answers 200 from the PC

## Rollback

Remove the domain from the project in Vercel, unset `NEXT_PUBLIC_SITE_URL`, and
redeploy. The `*.vercel.app` address keeps working throughout, so nothing is
lost by trying.

## What not to do

- Do not migrate the host now. The app needs a Node server for `/admin` and the
  database, so moving to a static host would drop the CMS.
- Do not spend on a platform change to fix one carrier's routing. Change the
  address, not the app.
