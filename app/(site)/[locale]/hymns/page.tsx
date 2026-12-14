import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { HymnLyrics } from "@/components/hymn-lyrics";
import { Reveal } from "@/components/reveal";
import { HymnFinder } from "@/components/hymn-finder";
import { WhatsAppIcon } from "@/components/social-icons";
import { pickLocale } from "@/lib/i18n-content";
import { listHymns } from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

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
  const ts = await getTranslations({ locale, namespace: "share" });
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
                  {/* Server-rendered share row: the WhatsApp anchor needs no
                      JavaScript, and the permalink is the card's own anchor. */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `${pickLocale(hymn.title, activeLocale)}\n${siteUrl}/${locale}/hymns${
                          hymn.number != null ? `#hymn-${hymn.number}` : ""
                        }`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                      {ts("whatsapp")}
                    </a>
                    {hymn.number != null && (
                      <a
                        href={`#hymn-${hymn.number}`}
                        aria-label={ts("permalink")}
                        title={ts("permalink")}
                        className="inline-flex min-h-[36px] items-center rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold tabular-nums text-ink/60 shadow-sm transition hover:bg-cloud hover:text-ink"
                      >
                        #{hymn.number}
                      </a>
                    )}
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
