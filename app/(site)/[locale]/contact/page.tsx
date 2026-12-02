import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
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
  const th = await getTranslations({ locale, namespace: "hero" });
  const links = contactLinks(await getContactSettings());
  const addressQuery = encodeURIComponent(
    `${siteConfig.address.line}, ${siteConfig.address.city}, ${siteConfig.address.country}`,
  );
  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${addressQuery}`;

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
              <div className="mt-3 space-y-4">
                <p className="text-ink/70">{t("empty")}</p>
                <Link
                  href="/visit"
                  className="inline-flex min-h-[44px] items-center rounded-full bg-accent px-5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-accent-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {th("ctaPrimary")}
                </Link>
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {links.map((l) => (
                  <li key={l.label} className="text-sm">
                    <span className="text-ink/70">{l.label}: </span>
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
        <div className="mt-4 flex justify-center">
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-brand-blue underline decoration-brand-blue/30 underline-offset-4 transition hover:decoration-brand-blue"
          >
            {t("directions")}
            <span aria-hidden>&rarr;</span>
          </a>
        </div>
      </div>
    </>
  );
}
