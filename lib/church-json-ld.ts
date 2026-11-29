import { siteConfig } from "@/lib/site-config";
import { siteUrl } from "@/lib/site-url";

// Locale-independent Church structured data. Rendered once from the public root
// layout so it covers every locale; admin routes deliberately omit it.
export function churchJsonLd() {
  const social = Object.values(siteConfig.social).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Church",
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    slogan: siteConfig.tagline,
    url: siteUrl,
    image: `${siteUrl}/og.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.address.line,
      addressLocality: siteConfig.address.city,
      addressCountry: "NG",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.map.lat,
      longitude: siteConfig.map.lng,
    },
    hasMap: siteConfig.map.url,
    ...(social.length ? { sameAs: social } : {}),
  };
}
