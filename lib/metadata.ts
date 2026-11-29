import type { Metadata } from "next";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/lib/site-config";

/**
 * One place that builds page metadata.
 *
 * Why: Next *replaces* `openGraph` wholesale when a page sets it (it does not
 * deep-merge with the layout), so the nine pages that returned
 * `openGraph: { title, description, url }` silently lost `og:image`,
 * `og:site_name` and `og:locale` — every shared link rendered as bare text.
 * Building the whole block here keeps canonicals, hreflang, Open Graph and
 * Twitter cards consistent for every route, including the `x-default` hreflang
 * that tells search engines which locale to serve to unmatched languages.
 */
export function buildPageMetadata(
  locale: string,
  {
    title,
    description,
    path = "",
    image = "/og.jpg",
    type = "website",
  }: {
    title: string;
    description: string;
    /** Locale-less route path, e.g. "records" or "records/<id>". */
    path?: string;
    /** Absolute URL or a path under /public. */
    image?: string;
    type?: "website" | "article";
  },
): Metadata {
  const suffix = path ? `/${path}` : "";
  const canonical = `/${locale}${suffix}`;
  const languages = {
    ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}${suffix}`])),
    "x-default": `/${routing.defaultLocale}${suffix}`,
  };
  const ogLocale =
    locale === "yo" ? "yo_NG" : locale === "pcm" ? "pcm_NG" : "en_NG";

  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type,
      siteName: siteConfig.name,
      title,
      description,
      url: canonical,
      locale: ogLocale,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
