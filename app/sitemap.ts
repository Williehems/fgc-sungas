import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/site-url";
import { listRecords } from "@/lib/queries";

// Static content routes (no locale prefix).
const paths = [
  "", // home
  "about",
  "tenets",
  "records",
  "welcome-messages",
  "bible-study",
  "hymns",
  "gallery",
  "events",
  "search",
  "give",
  "visit",
  "contact",
] as const;

function urlFor(locale: string, path: string): string {
  return `${siteUrl}/${locale}${path ? `/${path}` : ""}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Published records were missing from the sitemap entirely. They are the
  // church's actual content, so they belong here; the query is limited and
  // fails soft (an empty archive just means no detail URLs).
  const records = await listRecords(200).catch(() => []);
  const recordPaths = records.map((record) => `records/${record.id}`);
  const allPaths = [...paths, ...recordPaths];

  return allPaths.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: urlFor(locale, path),
      // No synthetic `lastModified: new Date()`: every URL claiming to have
      // changed at crawl time is noise that teaches crawlers to ignore the hint.
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : path.startsWith("records/") ? 0.6 : 0.7,
      // hreflang alternates so search engines pair the trilingual variants,
      // plus the locale-neutral fallback Google expects for unmatched languages.
      alternates: {
        languages: {
          ...Object.fromEntries(routing.locales.map((l) => [l, urlFor(l, path)])),
          "x-default": urlFor(routing.defaultLocale, path),
        },
      },
    })),
  );
}
