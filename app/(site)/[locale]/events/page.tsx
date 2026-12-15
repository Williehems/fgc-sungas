import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { EmptyStateCta } from "@/components/empty-state-cta";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { formatEventDay, formatEventRange } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import { normalizeEventStatus } from "@/lib/event-status";
import { listEvents, listPastEvents } from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "events" });
  const title = t("heading");
  const description = t("intro");
  const path = "events";
  return buildPageMetadata(locale, { title, description, path });
}

export default async function EventsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "events" });
  const th = await getTranslations({ locale, namespace: "hero" });
  const [events, past] = await Promise.all([listEvents(), listPastEvents(12)]);
  const activeLocale = locale as Locale;

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        {events.length === 0 ? (
          <EmptyState
            action={<EmptyStateCta href="/visit" label={th("ctaPrimary")} />}
          >
            {t("empty")}
          </EmptyState>
        ) : (
          <Reveal as="ul" className="space-y-5">
            {events.map((event) => {
              const description = pickLocale(event.description, activeLocale);
              const status = normalizeEventStatus(event.status);

              return (
                <li
                  key={event.id}
                  className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-ink/5 ring-1 ring-ink/10"
                >
                  <div className="flex flex-col sm:flex-row">
                    {event.image_url && (
                      <MediaFrame
                        src={event.image_url}
                        className="aspect-[4/5] w-full shrink-0 overflow-hidden bg-ink/[0.04] sm:w-[42%]"
                        imgClassName="h-full w-full object-cover"
                      />
                    )}

                    <div className="flex flex-1 flex-col justify-center p-5 sm:p-7">
                      {/* The date leads: it is the one thing a visitor is scanning for. */}
                      <time
                        dateTime={event.event_date}
                        className="font-accent italic text-accent"
                      >
                        {formatEventRange(
                          event.event_date,
                          event.ends_at,
                          activeLocale,
                        )}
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
                          <span className="text-sm text-ink/70">
                            {event.status_note ||
                              (status === "cancelled"
                                ? t("cancelledHint")
                                : t("postponedHint"))}
                          </span>
                        </p>
                      )}

                      <h2 className="mt-1.5 text-balance display text-2xl leading-snug text-ink sm:text-[1.75rem]">
                        <Link
                          href={`/events/${event.id}`}
                          className="transition hover:text-accent-dark"
                        >
                          {pickLocale(event.title, activeLocale)}
                        </Link>
                      </h2>

                      {event.location ? (
                        <p className="mt-2 flex items-start gap-1.5 text-sm text-ink/65">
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
                      ) : null}

                      {description ? (
                        <div className="mt-3">
                          <Markdown>{description}</Markdown>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </li>
              );
            })}
          </Reveal>
        )}

        {past.length > 0 && (
          <section className="mt-14">
            <h2 className="display text-2xl text-ink">{t("pastHeading")}</h2>
            <ul className="mt-4 space-y-2">
              {past.map((event) => (
                <li key={event.id}>
                  <Link
                    href={`/events/${event.id}`}
                    className="group flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl bg-white px-4 py-3 ring-1 ring-ink/10 transition hover:ring-ink/25"
                  >
                    <time
                      dateTime={event.event_date}
                      className="text-sm text-ink/60"
                    >
                      {formatEventDay(event.event_date, activeLocale)}
                    </time>
                    <span className="font-medium text-ink transition group-hover:text-accent-dark">
                      {pickLocale(event.title, activeLocale)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
