import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Markdown } from "@/components/markdown";
import { PrintButton } from "@/components/print-button";
import { ReadAloud } from "@/components/read-aloud";
import { Reveal } from "@/components/reveal";
import { ShareLinks } from "@/components/share-links";
import { pickLocale } from "@/lib/i18n-content";
import { images } from "@/lib/images";
import { tenets } from "@/lib/tenets";
import { buildPageMetadata } from "@/lib/metadata";
import { markdownToPlainText } from "@/lib/plain-text";
import { siteUrl } from "@/lib/site-url";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tenets" });
  const title = t("heading");
  const description = t("intro");
  const path = "tenets";
  return buildPageMetadata(locale, { title, description, path });
}

export default async function TenetsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "tenets" });
  const activeLocale = locale as Locale;
  const plain = tenets
    .map(
      (tenet) =>
        `${pickLocale(tenet.title, activeLocale)}. ${markdownToPlainText(
          pickLocale(tenet.body, activeLocale),
        )}`,
    )
    .join(" ");

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-2 px-4 pt-8 sm:px-6 lg:px-8">
        <ShareLinks url={`${siteUrl}/${locale}/tenets`} title={t("heading")} />
        <ReadAloud text={plain} />
        <PrintButton />
      </div>

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-8 sm:pb-24 sm:px-6 lg:px-8">
        {tenets.length === 0 ? (
          <EmptyState>{t("empty")}</EmptyState>
        ) : (
          <Reveal as="ol" className="space-y-4">
            {tenets.map((tenet) => (
              <li
                key={tenet.number}
                className="rounded-3xl bg-white p-5 shadow-lg shadow-ink/5 ring-1 ring-ink/10 sm:p-6"
              >
                <div className="flex items-baseline gap-3">
                  <span
                    className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-brand-gold/15 text-sm font-semibold tabular-nums text-ink/80 ring-1 ring-brand-gold/40"
                    aria-hidden
                  >
                    {tenet.number}
                  </span>
                  <h2 className="display text-balance text-xl leading-snug text-ink">
                    {pickLocale(tenet.title, activeLocale)}
                  </h2>
                </div>
                <div className="mt-1 pl-11">
                  <Markdown>{pickLocale(tenet.body, activeLocale)}</Markdown>
                </div>
              </li>
            ))}
          </Reveal>
        )}
      </div>
    </>
  );
}
