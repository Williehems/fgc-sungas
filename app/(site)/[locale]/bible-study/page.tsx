import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { EmptyState } from "@/components/empty-state";
import { EmptyStateCta } from "@/components/empty-state-cta";
import { MediaList } from "@/components/media-list";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { listMedia } from "@/lib/queries";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "bibleStudy" });
  const title = t("heading");
  const description = t("intro");
  const path = "bible-study";
  return buildPageMetadata(locale, { title, description, path });
}

// Thursday Bible Study recordings. These arrive as WhatsApp voice notes, get
// uploaded to Dropbox, and are served from the raw link, so nothing large is
// ever stored by the site itself.
export default async function BibleStudyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "bibleStudy" });
  const th = await getTranslations({ locale, namespace: "hero" });
  const recordings = await listMedia("whatsapp_recording");

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        {recordings.length === 0 ? (
          <EmptyState
            action={<EmptyStateCta href="/visit" label={th("ctaPrimary")} />}
          >
            {t("empty")}
          </EmptyState>
        ) : (
          <Reveal>
            <MediaList
              items={recordings}
              locale={locale as Locale}
              accent="bg-brand-red"
            />
          </Reveal>
        )}
      </div>
    </>
  );
}
