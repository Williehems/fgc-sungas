import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { MapEmbed } from "@/components/map-embed";
import { Reveal } from "@/components/reveal";
import { ServiceTimes } from "@/components/service-times";
import { images } from "@/lib/images";
import { siteConfig } from "@/lib/site-config";
import { getServices } from "@/lib/site-settings";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "visit" });
  const title = t("heading");
  const description = t("intro");
  const path = "visit";
  return buildPageMetadata(locale, { title, description, path });
}

export default async function VisitPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "visit" });

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.pageContact}
      />

      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 lg:px-8">
        <Reveal className="grid gap-6 sm:grid-cols-2">
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("whereHeading")}</h2>
            <p className="mt-3 text-ink/75">{t("whereBody")}</p>
            <address className="mt-4 text-sm not-italic text-ink/70">
              {siteConfig.address.line}
              <br />
              {siteConfig.address.city}
            </address>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("expectHeading")}</h2>
            <p className="mt-3 text-ink/75">{t("expectBody")}</p>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("firstTimeHeading")}</h2>
            <p className="mt-3 text-ink/75">{t("firstTimeBody")}</p>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("wearHeading")}</h2>
            <p className="mt-3 text-ink/75">{t("wearBody")}</p>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("kidsHeading")}</h2>
            <p className="mt-3 text-ink/75">{t("kidsBody")}</p>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("arrivalHeading")}</h2>
            <p className="mt-3 text-ink/75">{t("arrivalBody")}</p>
          </section>
        </Reveal>
      </div>

      <ServiceTimes services={await getServices()} className="pt-12" />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        <MapEmbed title={siteConfig.name} />
      </div>
    </>
  );
}
