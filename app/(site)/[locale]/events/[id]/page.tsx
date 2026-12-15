import { cache } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { AddToCalendar } from "@/components/add-to-calendar";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { ShareLinks } from "@/components/share-links";
import { formatEventRange } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import { normalizeEventStatus } from "@/lib/event-status";
import { buildPageMetadata } from "@/lib/metadata";
import { getEvent } from "@/lib/queries";
import { siteConfig } from "@/lib/site-config";
import { siteUrl } from "@/lib/site-url";

export const revalidate = 60;

// generateMetadata and the page both need the event; React's cache dedupes the
// two raw pg queries into one per request.
const loadEvent = cache(getEvent);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const event = await loadEvent(id);
  if (!event) {
    const t = await getTranslations({ locale, namespace: "events" });
    return { title: t("heading") };
  }
  const title = pickLocale(event.title, locale as Locale);
  const description = event.description
    ? pickLocale(event.description, locale as Locale)
        .replace(/[#*_>`]/g, "")
        .trim()
        .slice(0, 160) || title
    : title;

  return buildPageMetadata(locale, {
    title,
    description,
    path: `events/${id}`,
    image: event.image_url || "/og.jpg",
    type: "article",
  });
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const event = await loadEvent(id);
  if (!event) notFound();

  const t = await getTranslations({ locale, namespace: "events" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const activeLocale = locale as Locale;
  const title = pickLocale(event.title, activeLocale);
  const description = event.description
    ? pickLocale(event.description, activeLocale)
    : "";
  const plainDescription = description.replace(/[#*_>`]/g, " ").replace(/\s+/g, " ").trim();
  const status = normalizeEventStatus(event.status);
  const url = `${siteUrl}/${locale}/events/${id}`;
  const location =
    event.location ||
    `${siteConfig.address.line}, ${siteConfig.address.city}, ${siteConfig.address.country}`;

  // Event structured data so a search result can show the date and place
  // inline. `<` is escaped because JSON.stringify leaves it raw and a title
  // containing "</script>" would otherwise break out of the tag.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: title,
    startDate: event.event_date,
    ...(event.ends_at ? { endDate: event.ends_at } : {}),
    eventStatus:
      status === "cancelled"
        ? "https://schema.org/EventCancelled"
        : status === "postponed"
          ? "https://schema.org/EventPostponed"
          : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: siteConfig.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: siteConfig.address.line,
        addressLocality: siteConfig.address.city,
        addressCountry: "NG",
      },
    },
    ...(event.image_url ? { image: event.image_url } : {}),
    description: plainDescription || title,
    url,
  };

  return (
    <article className="mx-auto max-w-3xl px-4 pb-16 pt-24 sm:pb-24 sm:pt-28">
      <Link
        href="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 transition hover:text-ink"
      >
        <span aria-hidden>&larr;</span>
        {tc("back")}
      </Link>

      {event.image_url && (
        <MediaFrame
          src={event.image_url}
          className="fade-in mt-6 aspect-[16/10] overflow-hidden rounded-2xl bg-ink/[0.04] ring-1 ring-ink/10"
          imgClassName="h-full w-full object-cover"
        />
      )}

      <header className="fade-in mt-6">
        <time
          dateTime={event.event_date}
          className="font-accent italic text-accent"
        >
          {formatEventRange(event.event_date, event.ends_at, activeLocale)}
        </time>

        {status !== "scheduled" && (
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ring-1 ${
                status === "cancelled"
                  ? "bg-accent/10 text-accent-dark ring-accent/25"
                  : "bg-brand-gold/10 text-brand-goldDark ring-brand-gold/40"
              }`}
            >
              {t(`status.${status}`)}
            </span>
            {event.status_note && (
              <span className="text-sm text-ink/70">{event.status_note}</span>
            )}
          </p>
        )}

        <h1 className="mt-3 text-balance display text-3xl leading-tight sm:text-4xl">
          {title}
        </h1>

        {event.location && (
          <p className="mt-3 flex items-start gap-1.5 text-sm text-ink/65">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-4 w-4 shrink-0 text-ink/40"
              aria-hidden
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {event.location}
          </p>
        )}

        <span className="mt-5 block h-1 w-10 rounded-full bg-accent" aria-hidden />

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <ShareLinks url={url} title={title} />
        </div>

        {status !== "cancelled" && (
          <div className="mt-3">
            <AddToCalendar
              title={title}
              description={plainDescription || undefined}
              location={location}
              start={event.event_date}
              end={event.ends_at}
              url={url}
            />
          </div>
        )}
      </header>

      {description && (
        <div className="mt-6">
          <Markdown>{description}</Markdown>
        </div>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </article>
  );
}
