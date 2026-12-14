// Single source of truth for the site's absolute origin.
//
// In production the address must be configured. A missing or malformed
// NEXT_PUBLIC_SITE_URL would leak into canonicals, Open Graph tags, the
// sitemap, robots.txt and the JSON-LD, so this module throws instead of
// silently shipping the wrong origin. During a production *build*
// (NEXT_PHASE=phase-production-build) and in development it falls back to the
// known deployment address, so `next build` and local runs need no extra setup.
//
// VERCEL_URL, VERCEL_BRANCH_URL and similar variables are deliberately ignored:
// they point at preview deployments, and a preview host leaking into canonicals
// would make search engines and WhatsApp previews use a temporary address
// instead of the real one.
const PRODUCTION_ORIGIN = "https://fgc-sungas.vercel.app";
const BUILD_PHASE = "phase-production-build";

/**
 * Turn a configured address into a bare origin such as "https://example.org".
 *
 * Values typed into a hosting dashboard often arrive without the scheme
 * ("example.org"). `new URL()` throws on those, and callers such as the admin
 * layout run `new URL(siteUrl)` during the build, so one missing "https://"
 * would fail the whole deployment. A scheme is added when it is absent, a path
 * or trailing slash is dropped, and anything unparseable returns null so the
 * caller can decide whether that is fatal.
 */
function normalizeOrigin(value: string): string | null {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (trimmed.length === 0) return null;

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    // origin drops any path, query and trailing slash.
    return url.origin;
  } catch {
    return null;
  }
}

const configured = normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? "");

// NEXT_PHASE is set by the Next.js CLI while `next build` runs, so a build
// without the variable still succeeds; only a production *runtime* without it
// fails. `NODE_ENV` is "production" in both cases.
const isProductionRuntime =
  process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== BUILD_PHASE;

if (!configured && isProductionRuntime) {
  throw new Error(
    "NEXT_PUBLIC_SITE_URL is required in production (e.g. https://fgc-sungas.vercel.app). " +
      "Canonicals, Open Graph tags, sitemap.xml, robots.txt and the JSON-LD all derive from it.",
  );
}

if (!configured && (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().length > 0) {
  console.warn(
    `NEXT_PUBLIC_SITE_URL is not a valid http(s) origin: ${process.env.NEXT_PUBLIC_SITE_URL}. ` +
      `Falling back to ${PRODUCTION_ORIGIN}.`,
  );
}

export const siteUrl = configured ?? PRODUCTION_ORIGIN;
