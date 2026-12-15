import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { EmptyStateCta } from "@/components/empty-state-cta";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { formatDay } from "@/lib/dates";
import { pickLocale } from "@/lib/i18n-content";
import { badge } from "@/lib/badge";
import { listRecords } from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

// Content is admin-published, so the page must not be frozen at build time.
// A minute is a fine ceiling for an archive; Phase 4 will call revalidatePath
// on publish so a new record appears immediately.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "records" });
  const title = t("heading");
  const description = t("intro");
  const path = "records";
  const meta = buildPageMetadata(locale, { title, description, path });
  // Feed discovery: readers and browsers offer the archive's RSS feed.
  return {
    ...meta,
    alternates: {
      ...meta.alternates,
      types: {
        "application/rss+xml": `${siteUrl}/${locale}/records/feed.xml`,
      },
    },
  };
}

export default async function RecordsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "records" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const th = await getTranslations({ locale, namespace: "hero" });
  const records = await listRecords();
  const activeLocale = locale as Locale;

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        {records.length === 0 ? (
          <EmptyState
            action={<EmptyStateCta href="/visit" label={th("ctaPrimary")} />}
          >
            {t("empty")}
          </EmptyState>
        ) : (
          <Reveal as="ul" className="space-y-4">
            {records.map((record) => (
              <li key={record.id}>
                <Link
                  href={`/records/${record.id}`}
                  className="group block rounded-3xl bg-white p-5 shadow-lg shadow-ink/5 ring-1 ring-ink/10 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-ink/10 hover:ring-accent/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-6"
                >
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${badge[record.type]}`}
                    >
                      {t(`types.${record.type}`)}
                    </span>
                    <time
                      dateTime={record.date}
                      className="font-accent italic text-ink/70"
                    >
                      {formatDay(record.date, activeLocale)}
                    </time>
                    {record.video_url ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-medium text-ink/70">
                        <svg
                          width="10"
                          height="10"
                          viewBox="0 0 12 12"
                          fill="currentColor"
                          aria-hidden
                        >
                          <path d="M2.5 1.5 10 6l-7.5 4.5z" />
                        </svg>
                        {t("video")}
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-3 text-balance display text-xl leading-snug text-ink">
                    {pickLocale(record.title, activeLocale)}
                  </h2>

                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                    {tc("readMore")}
                    <span
                      className="transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    >
                      &rarr;
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </Reveal>
        )}
      </div>
    </>
  );
}
