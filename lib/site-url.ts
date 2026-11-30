// Single source of truth for the site's absolute origin.
//
// Reads NEXT_PUBLIC_SITE_URL when it is set. Otherwise it falls back to the
// production address below. It never reads VERCEL_URL, VERCEL_BRANCH_URL or any
// other Vercel deployment variable, because those point at preview deployments.
// A preview host leaking into canonicals, Open Graph tags, the sitemap or the
// JSON-LD would make search engines and WhatsApp previews use a temporary
// address instead of the real one.
const PRODUCTION_ORIGIN = "https://fgc-sungas.vercel.app";

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const origin =
    configured && configured.length > 0 ? configured : PRODUCTION_ORIGIN;

  // Strip any trailing slashes so callers can always append "/path" safely.
  return origin.replace(/\/+$/, "");
}

export const siteUrl = resolveSiteUrl();
