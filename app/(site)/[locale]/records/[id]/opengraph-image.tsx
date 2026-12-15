import type { Locale } from "@/i18n/routing";
import { pickLocale } from "@/lib/i18n-content";
import {
  ogContentType,
  ogSize,
  renderOgCard,
} from "@/lib/og-card";
import { getRecord } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";

// Generated share card for a record page: Next adds the og:image tags for this
// route automatically, which is why the page metadata no longer sets `image`.
export const alt = `A sermon record from ${siteConfig.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const record = await getRecord(id);
  if (!record) {
    return renderOgCard({
      eyebrow: "Records",
      title: siteConfig.name,
      footer: siteConfig.tagline,
    });
  }

  return renderOgCard({
    eyebrow: "Sermon record",
    title: pickLocale(record.title, locale as Locale),
    footer: record.date,
  });
}
