import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { MediaFrame } from "@/components/media-frame";
import { formatDateTime, formatEventStamp, formatTime } from "@/lib/dates";
import { normalizeEventStatus } from "@/lib/event-status";
import { pickLocale } from "@/lib/i18n-content";
import type { EventRow } from "@/lib/queries";

/**
 * The soonest published event, shown as a dark band tucked under the hero.
 *
 * It is server-rendered from the same `listEvents()` query the events page
 * uses, so the homepage cannot advertise an event that the events page has
 * already dropped. When nothing is upcoming the whole band disappears: a
 * heading over an empty card is worse than no band at all.
 */
export function NextEvent({ events }: { events: EventRow[] }) {
  const t = useTranslations();
  const locale = useLocale() as Locale;
  const event = events[0];

  if (!event) return null;

  const stamp = formatEventStamp(event.event_date, locale);
  const title = pickLocale(event.title, locale);
  const status = normalizeEventStatus(event.status);

  return (
    <section
      aria-labelledby="next-event-heading"
      className="relative z-10 mx-auto -mt-12 w-full max-w-6xl px-4 sm:-mt-16 sm:px-6 lg:px-8"
    >
      <div className="overflow-hidden rounded-3xl bg-ink text-white shadow-2xl shadow-ink/25 ring-1 ring-white/10">
        <div className="flex flex-col gap-6 p-5 sm:p-7 lg:flex-row lg:items-center lg:gap-8">
          <time
            dateTime={event.event_date}
            className="flex items-center gap-4 sm:gap-5"
          >
            <span className="flex min-w-[4.5rem] flex-col items-center justify-center rounded-2xl bg-white/10 px-3 py-2.5 text-center ring-1 ring-white/15">
              <span className="text-sm font-semibold text-white/70">
                {stamp?.month ?? ""}
              </span>
              <span className="display mt-0.5 text-4xl leading-none tabular-nums text-white">
                {stamp?.day ?? ""}
              </span>
            </span>

            <span className="flex flex-col gap-1">
              <span className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-gold">
                {t("home.nextEyebrow")}
              </span>
              <span className="font-accent text-base italic text-white/80">
                {stamp
                  ? `${stamp.weekday} · ${stamp.time}${
                      event.ends_at
                        ? ` - ${formatTime(event.ends_at, locale)}`
                        : ""
                    }`
                  : formatDateTime(event.event_date, locale)}
              </span>
            </span>
          </time>

          <div className="min-w-0 flex-1">
            <h2
              id="next-event-heading"
              className="display text-balance text-2xl leading-tight text-white sm:text-3xl"
            >
              {title}
            </h2>

            {status !== "scheduled" && (
              <p className="mt-2 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ring-1 ${
                    status === "cancelled"
                      ? "bg-brand-red/25 text-white ring-brand-red/40"
                      : "bg-brand-goldDark/25 text-white ring-brand-goldDark/40"
                  }`}
                >
                  {t(`events.status.${status}`)}
                </span>
                <span className="text-sm text-white/70">
                  {event.status_note ||
                    (status === "cancelled"
                      ? t("events.cancelledHint")
                      : t("events.postponedHint"))}
                </span>
              </p>
            )}

            {event.location ? (
              <p className="mt-2 flex items-start gap-1.5 text-sm text-white/70">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 h-4 w-4 shrink-0 text-white/50"
                  aria-hidden
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {event.location}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-4 lg:justify-end">
            {event.image_url ? (
              <MediaFrame
                src={event.image_url}
                className="aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/15 sm:w-24 lg:w-28"
                imgClassName="h-full w-full object-cover"
                alt={title}
              />
            ) : null}

            <Link
              href="/events"
              className="group inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-black/20 transition-colors duration-200 hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t("home.nextViewAll")}
              <span
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                aria-hidden
              >
                &rarr;
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
