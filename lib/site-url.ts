// Single source of truth for the site's absolute origin.
//
// Reads NEXT_PUBLIC_SITE_URL when it is set. Otherwise it falls back to the
// production address below. It never reads VERCEL_URL, VERCEL_BRANCH_URL or any
// other Vercel deployment variable, because those point at preview deployments.
// A preview host leaking into canonicals, Open Graph tags, the sitemap or the
// JSON-LD would make search engines and WhatsApp previews use a temporary
// address instead of the real one.
const PRODUCTION_ORIGIN = "https://fgc-sungas.vercel.app";

/**
 * Turn a configured address into a bare origin such as "https://example.org".
 *
 * Values typed into a hosting dashboard often arrive without the scheme
 * ("example.org"). `new URL()` throws on those, and callers such as the admin
 * layout run `new URL(siteUrl)` during the build, so one missing "https://"
 * would fail the whole deployment. A scheme is added when it is absent, a path
 * or trailing slash is dropped, and anything still unparseable falls back to
 * the production origin instead of breaking the build.
 */
function normalizeOrigin(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (trimmed.length === 0) return PRODUCTION_ORIGIN;

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return PRODUCTION_ORIGIN;
    }
    // origin drops any path, query and trailing slash.
    return url.origin;
  } catch {
    return PRODUCTION_ORIGIN;
  }
}

export const siteUrl = normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? "");
