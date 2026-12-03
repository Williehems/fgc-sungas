import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { EmptyStateCta } from "@/components/empty-state-cta";
import { Markdown } from "@/components/markdown";
import { MediaFrame } from "@/components/media-frame";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { formatDateTime } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import { listEvents } from "@/lib/queries";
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
  const events = await listEvents();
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

              return (
                <li
                  key={event.id}
                  className="rounded-3xl bg-white p-5 shadow-lg shadow-ink/5 ring-1 ring-ink/10 sm:p-6"
                >
                  {event.image_url && (
                    <MediaFrame
                      src={event.image_url}
                      className="mb-4 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 aspect-[2/1] w-[calc(100%+2.5rem)] sm:w-[calc(100%+3rem)] overflow-hidden bg-ink/5"
                      imgClassName="h-full w-full object-cover"
                    />
                  )}

                  <div>
                    {/* The date leads: it is the one thing a visitor is scanning for. */}
                    <time
                      dateTime={event.event_date}
                      className="font-accent italic text-accent"
                    >
                      {formatDateTime(event.event_date, activeLocale)}
                    </time>

                    <h2 className="mt-1.5 text-balance display text-xl leading-snug text-ink">
                      {pickLocale(event.title, activeLocale)}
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
                </li>
              );
            })}
          </Reveal>
        )}
      </div>
    </>
  );
}
