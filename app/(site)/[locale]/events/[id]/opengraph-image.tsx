import type { Locale } from "@/i18n/routing";
import { formatEventRange } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import {
  ogContentType,
  ogSize,
  renderOgCard,
} from "@/lib/og-card";
import { getEvent } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";

// Generated share card for an event page (see the record card for context).
export const alt = `An event at ${siteConfig.name}`;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const event = await getEvent(id);
  if (!event) {
    return renderOgCard({
      eyebrow: "Events",
      title: siteConfig.name,
      footer: siteConfig.tagline,
    });
  }

  return renderOgCard({
    eyebrow: "Church event",
    title: pickLocale(event.title, locale as Locale),
    footer: formatEventRange(event.event_date, event.ends_at, locale as Locale),
  });
}
