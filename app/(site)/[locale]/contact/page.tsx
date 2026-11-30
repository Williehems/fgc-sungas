import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { MapEmbed } from "@/components/map-embed";
import { Reveal } from "@/components/reveal";
import { images } from "@/lib/images";
import { siteConfig, type Social } from "@/lib/site-config";
import { getContactSettings } from "@/lib/site-settings";
import { buildPageMetadata } from "@/lib/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  const title = t("heading");
  const description = t("intro");
  const path = "contact";
  return buildPageMetadata(locale, { title, description, path });
}

// Build a label + href for whichever social/contact fields are filled in.
// All are empty at launch (see site-config); the page shows contact.empty then.
// `siteConfig.social` is typed as plain strings (see lib/site-config.ts), so no
// cast is required for the truthiness guards below.
function contactLinks(s: Social) {
  const out: { label: string; value: string; href: string }[] = [];
  if (s.phone)
    out.push({
      label: "Phone",
      value: s.phone,
      href: `tel:${s.phone.replace(/\s+/g, "")}`,
    });
  if (s.whatsapp)
    out.push({
      label: "WhatsApp",
      value: s.whatsapp,
      href: `https://wa.me/${s.whatsapp.replace(/[^\d]/g, "")}`,
    });
  if (s.email)
    out.push({ label: "Email", value: s.email, href: `mailto:${s.email}` });
  if (s.facebook)
    out.push({ label: "Facebook", value: s.facebook, href: s.facebook });
  if (s.youtube)
    out.push({ label: "YouTube", value: s.youtube, href: s.youtube });
  return out;
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "contact" });
  const links = contactLinks(await getContactSettings());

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
            <h2 className="display text-xl text-ink">{t("addressHeading")}</h2>
            <address className="mt-3 not-italic text-ink/75">
              {siteConfig.address.line}
              <br />
              {siteConfig.address.city}
              <br />
              {siteConfig.address.country}
            </address>
          </section>
          <section className="rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10">
            <h2 className="display text-xl text-ink">{t("connectHeading")}</h2>
            {links.length === 0 ? (
              <p className="mt-3 text-ink/60">{t("empty")}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {links.map((l) => (
                  <li key={l.label} className="text-sm">
                    <span className="text-ink/60">{l.label}: </span>
                    <a
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel={
                        l.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="text-brand-blue hover:underline"
                    >
                      {l.value}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </Reveal>
      </div>

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-12 sm:pb-24 sm:px-6 lg:px-8">
        <MapEmbed title={siteConfig.name} />
      </div>
    </>
  );
}
