import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The admin is a password gate, not content: keep it out of the index and
      // stop crawlers spending budget on redirect chains. The admin root layout
      // also sends `noindex` for anything that slips through.
      disallow: ["/admin/", "/admin", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
