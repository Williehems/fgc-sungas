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
  const t = await getTranslations({ locale, namespace: "welcomeMessages" });
  const title = t("heading");
  const description = t("intro");
  const path = "welcome-messages";
  return buildPageMetadata(locale, { title, description, path });
}

export default async function WelcomeMessagesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "welcomeMessages" });
  const th = await getTranslations({ locale, namespace: "hero" });
  const messages = await listMedia("welcome_message");

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageWorship}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        {messages.length === 0 ? (
          <EmptyState
            action={<EmptyStateCta href="/visit" label={th("ctaPrimary")} />}
          >
            {t("empty")}
          </EmptyState>
        ) : (
          <Reveal>
            <MediaList
              items={messages}
              locale={locale as Locale}
              accent="bg-brand-gold"
            />
          </Reveal>
        )}
      </div>
    </>
  );
}
