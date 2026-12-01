import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// Security headers applied to every response. HSTS is production-only: it is
// only meaningful over a real TLS domain (the site runs on localhost in dev),
// so it is gated on NODE_ENV === "production".
//
// CSP: the Church JSON-LD <script> (app/layout.tsx) and the audio progress
// bar's inline `style` (components/audio-player.tsx) are the only inline
// script/style on the site and there's no nonce infrastructure, so script-src
// and style-src keep 'unsafe-inline'. frame-src is scoped to the one real
// embed (the keyless Google Maps iframe, components/map-embed.tsx); the www
// host is required too because maps.google.com 302-redirects the frame to
// www.google.com/maps and CSP re-checks frame-src on that redirect. media-src
// covers Dropbox-hosted recordings (lib/dropbox.ts converts share links to
// dl.dropboxusercontent.com) and Internet Archive, whose /download/ URLs 302 to
// a dnXXXXXX.<region>.archive.org host, so the wildcard is required and CSP
// re-checks media-src on that redirect. img-src stays broad (https:) because
// admin-entered image_url fields can point anywhere, not just /public.
//
// 'unsafe-eval' is development-only: `next dev` runs the webpack dev runtime,
// which evals strings (eval-source-map), so without it hydration never runs
// (no mobile menu, no audio player, no scroll reveal). Production bundles do
// not eval, so the shipped header stays without it.
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "media-src 'self' https://dl.dropboxusercontent.com https://www.dropbox.com https://*.public.blob.vercel-storage.com https://archive.org https://*.archive.org data:",
  "frame-src https://maps.google.com https://www.google.com",
  "connect-src 'self' https://dl.dropboxusercontent.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  { key: "Content-Security-Policy", value: csp },
];

if (process.env.NODE_ENV === "production") {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // A stray package-lock.json above this repo (C:\Users\willi) makes Next guess
  // the wrong workspace root and warn on every build. Pinning the root here
  // keeps module resolution and file tracing inside the project.
  turbopack: { root: import.meta.dirname },
  outputFileTracingRoot: import.meta.dirname,
  experimental: {
    // app/global-not-found.tsx returns a real HTTP 404 for unmatched URLs even
    // though this app has two root layouts. See app/global-not-found.tsx.
    globalNotFound: true,
  },
  async headers() {
    return [
      {
        // `/:path*` matches the root and every nested route, including the
        // `/_next/static/...` JS chunks (where nosniff is desirable).
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  images: {
    // All photos are served locally from /public (see lib/images.ts), so this
    // only trims which resized variants Next generates at request time. Sizes
    // matched to the breakpoints actually used across the site (sm: 640,
    // lg: 1024, plus a couple of wide desktop steps for the 100vw full-bleed
    // banners) instead of Next's full default ladder.
    deviceSizes: [640, 768, 1024, 1280, 1536, 1920, 2560],
    imageSizes: [40, 64, 96, 128, 256, 384],
    // Admin uploads are stored in Vercel Blob in production, so next/image
    // needs to know that host is allowed. Without this, a Blob-hosted record or
    // event image throws "hostname is not configured".
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      // Internet Archive serves item files from archive.org and 302-redirects to
      // a dnXXXXXX.<region>.archive.org host. The optimizer fetches the source
      // URL, so archive.org is the entry that matters; the wildcard also lets an
      // admin paste a direct dnXXXXXX URL.
      { protocol: "https", hostname: "archive.org" },
      { protocol: "https", hostname: "*.archive.org" },
    ],
  },
};

const config = withNextIntl(nextConfig);
// Opt-in bundle analysis: ANALYZE=true npm run build. Lazily required so a
// box that hasn't run `npm install` for the new devDependency yet doesn't
// fail an ordinary build.
export default process.env.ANALYZE === "true"
  ? (await import("@next/bundle-analyzer")).default({ enabled: true })(config)
  : config;
