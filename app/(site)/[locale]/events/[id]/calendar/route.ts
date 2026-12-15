import { getEvent } from "@/lib/queries";
import { pickLocale } from "@/lib/i18n-content";
import { normalizeEventStatus } from "@/lib/event-status";
import { buildEventIcs } from "@/lib/ics";
import { siteConfig } from "@/lib/site-config";
import { siteUrl } from "@/lib/site-url";
import type { Locale } from "@/i18n/routing";

// GET /[locale]/events/[id]/calendar -> the event as an .ics download.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ locale: string; id: string }> },
) {
  const { locale, id } = await params;
  const event = await getEvent(id);
  if (!event) return new Response("Not found", { status: 404 });

  const activeLocale = locale as Locale;
  const title = pickLocale(event.title, activeLocale);
  const description = event.description
    ? pickLocale(event.description, activeLocale)
    : "";
  const location =
    event.location ||
    `${siteConfig.address.line}, ${siteConfig.address.city}, ${siteConfig.address.country}`;

  const ics = buildEventIcs({
    id: event.id,
    title,
    description,
    location,
    start: event.event_date,
    end: event.ends_at,
    url: `${siteUrl}/${locale}/events/${id}`,
    cancelled: normalizeEventStatus(event.status) === "cancelled",
  });

  return new Response(ics, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="fgc-event-${id}.ics"`,
      "cache-control": "public, max-age=60",
    },
  });
}
