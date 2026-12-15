import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { PageHeader } from "@/components/page-header";
import { formatDay, formatEventDay } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import {
  searchEvents,
  searchHymns,
  searchRecords,
} from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "search" });
  return buildPageMetadata(locale, {
    title: t("heading"),
    description: t("intro"),
    path: "search",
  });
}

const MIN_LENGTH = 2;
const MAX_LENGTH = 100;

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "search" });
  const activeLocale = locale as Locale;
  const q = ((await searchParams).q ?? "").trim().slice(0, MAX_LENGTH);
  const searching = q.length >= MIN_LENGTH;

  const [records, events, hymns] = searching
    ? await Promise.all([
        searchRecords(q),
        searchEvents(q),
        searchHymns(q),
      ])
    : [[], [], []];
  const total = records.length + events.length + hymns.length;

  const groupHeading = "mt-8 display text-lg text-ink";
  const itemLink =
    "block rounded-xl px-3 py-2.5 text-sm transition hover:bg-white hover:shadow-sm";

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-3xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        <form method="get" role="search" className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={q}
            maxLength={MAX_LENGTH}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="min-h-[44px] w-full rounded-full border border-ink/15 bg-white px-4 text-sm text-ink placeholder:text-ink/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-dark"
          >
            {t("submit")}
          </button>
        </form>

        {!searching ? (
          <p className="mt-6 text-sm text-ink/60">{t("hint")}</p>
        ) : total === 0 ? (
          <p className="mt-6 text-sm text-ink/60">{t("noResults", { q })}</p>
        ) : (
          <>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-ink/50">
              {t("resultsFor", { q })}
            </p>

            {records.length > 0 && (
              <section>
                <h2 className={groupHeading}>{t("records")}</h2>
                <ul className="mt-2 divide-y divide-ink/[0.06] rounded-2xl bg-white/60 ring-1 ring-ink/10">
                  {records.map((record) => (
                    <li key={record.id}>
                      <Link
                        href={`/records/${record.id}`}
                        className={itemLink}
                      >
                        <span className="font-medium text-ink">
                          {pickLocale(record.title, activeLocale)}
                        </span>
                        <span className="ml-2 text-xs text-ink/50">
                          {formatDay(record.date, activeLocale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {events.length > 0 && (
              <section>
                <h2 className={groupHeading}>{t("events")}</h2>
                <ul className="mt-2 divide-y divide-ink/[0.06] rounded-2xl bg-white/60 ring-1 ring-ink/10">
                  {events.map((event) => (
                    <li key={event.id}>
                      <Link href={`/events/${event.id}`} className={itemLink}>
                        <span className="font-medium text-ink">
                          {pickLocale(event.title, activeLocale)}
                        </span>
                        <span className="ml-2 text-xs text-ink/50">
                          {formatEventDay(event.event_date, activeLocale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hymns.length > 0 && (
              <section>
                <h2 className={groupHeading}>{t("hymns")}</h2>
                <ul className="mt-2 divide-y divide-ink/[0.06] rounded-2xl bg-white/60 ring-1 ring-ink/10">
                  {hymns.map((hymn) => (
                    <li key={hymn.id}>
                      <Link
                        href={
                          hymn.number != null
                            ? `/hymns#hymn-${hymn.number}`
                            : "/hymns"
                        }
                        className={itemLink}
                      >
                        {hymn.number != null && (
                          <span className="mr-1.5 tabular-nums text-ink/50">
                            {hymn.number}.
                          </span>
                        )}
                        <span className="font-medium text-ink">
                          {pickLocale(hymn.title, activeLocale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </>
  );
}
