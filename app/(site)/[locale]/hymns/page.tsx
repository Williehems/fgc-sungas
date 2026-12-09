import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { HymnLyrics } from "@/components/hymn-lyrics";
import { Reveal } from "@/components/reveal";
import { HymnFinder } from "@/components/hymn-finder";
import { pickLocale } from "@/lib/i18n-content";
import { listHymns } from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";

// Hymns are edited in /admin, so the page must not freeze at build time.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "hymns" });
  const title = t("heading");
  const description = t("intro");
  const path = "hymns";
  return buildPageMetadata(locale, { title, description, path });
}

export default async function HymnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "hymns" });
  const activeLocale = locale as Locale;
  const hymns = await listHymns();

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        {hymns.length === 0 ? (
          <EmptyState>{t("empty")}</EmptyState>
        ) : (
          <>
            <HymnFinder
              total={hymns.length}
              hymns={hymns.map((hymn) => ({
                number: hymn.number != null ? String(hymn.number) : "",
                title: pickLocale(hymn.title, activeLocale),
              }))}
            />
            <Reveal as="ul" className="space-y-4">
              {hymns.map((hymn, i) => (
                <li
                  key={hymn.number ?? `hymn-${i}`}
                  id={hymn.number != null ? `hymn-${hymn.number}` : undefined}
                  data-hymn
                  data-hymn-number={hymn.number ?? ""}
                  data-hymn-title={pickLocale(hymn.title, activeLocale)}
                  className="scroll-mt-44 rounded-3xl bg-white p-5 shadow-lg shadow-ink/5 ring-1 ring-ink/10 sm:p-6"
                >
                  <h2 className="flex items-baseline gap-2 text-balance display text-xl leading-snug text-ink">
                    {hymn.number != null ? (
                      <span className="tabular-nums text-ink/70">
                        {hymn.number}.
                      </span>
                    ) : null}
                    {pickLocale(hymn.title, activeLocale)}
                  </h2>
                  <div className="mt-2">
                    <HymnLyrics
                      lyrics={pickLocale(hymn.lyrics, activeLocale)}
                    />
                  </div>
                </li>
              ))}
            </Reveal>
          </>
        )}
      </div>
    </>
  );
}
