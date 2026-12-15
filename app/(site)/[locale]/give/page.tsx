import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/page-header";
import { CopyValue } from "@/components/copy-value";
import { getGivingDetails } from "@/lib/site-settings";
import { images } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";

// Bank details are edited in /admin/settings.
export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "give" });
  return buildPageMetadata(locale, {
    title: t("heading"),
    description: t("intro"),
    path: "give",
  });
}

export default async function GivePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "give" });
  const giving = await getGivingDetails();
  const hasBank = Boolean(giving.accountNumber);

  const rows = [
    { label: t("bankName"), value: giving.bankName },
    { label: t("accountName"), value: giving.accountName },
    { label: t("accountNumber"), value: giving.accountNumber },
  ].filter((row) => row.value);

  return (
    <>
      <PageHeader
        title={t("heading")}
        intro={t("intro")}
        image={images.ctaGive}
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("inPersonTitle")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/70">
              {t("inPersonBody")}
            </p>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("bankTitle")}</h2>
            {hasBank ? (
              <>
                <dl className="mt-3 space-y-2.5">
                  {rows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-xs font-medium uppercase tracking-wide text-ink/50">
                        {row.label}
                      </dt>
                      <dd className="break-words text-sm font-medium text-ink">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                <CopyValue
                  value={giving.accountNumber}
                  label={t("copyAccount")}
                  copiedLabel={t("copied")}
                  className="mt-4"
                />
              </>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-ink/70">
                {t("notPublished")}
              </p>
            )}
          </section>
        </div>

        <p className="mt-8 text-sm text-ink/70">
          {t("questions")}{" "}
          <Link
            href="/contact"
            className="font-medium text-accent-dark underline-offset-4 hover:underline"
          >
            {t("contactLink")}
          </Link>
        </p>
      </div>
    </>
  );
}
