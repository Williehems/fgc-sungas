// Canonical origin for absolute URLs (metadataBase, sitemap, robots, OG tags,
// JSON-LD). Set NEXT_PUBLIC_SITE_URL to the real production origin at deploy
// time (e.g. https://fgcsungas.org).
//
// The localhost fallback exists for `next dev` only. A production build with no
// configured origin used to ship `http://localhost:3100` in every canonical,
// sitemap entry and robots directive — silently de-indexing the site — so it now
// fails the build instead.
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");

  // VERCEL_URL is the deployment host Vercel injects at build and runtime.
  const vercel = process.env.NEXT_PUBLIC_VERCEL_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL is not set. Absolute URLs (canonical, OG, sitemap, robots, JSON-LD) would point at localhost, so the production build is refused. Set it to the site origin, e.g. https://fgcsungas.org",
    );
  }

  return `http://localhost:${process.env.PORT ?? "3000"}`;
}

export const siteUrl = resolveSiteUrl();
