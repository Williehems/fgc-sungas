import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { NewsletterForm } from "@/components/newsletter-form";
import { siteConfig, type Social } from "@/lib/site-config";
import type { PublicService } from "@/lib/service-schedule";
import { weekdayName } from "@/lib/weekday";
import {
  WhatsAppIcon,
  YouTubeIcon,
  FacebookIcon,
} from "@/components/social-icons";

// Social/contact rows for the footer's Connect column. Only entries with a
// non-empty value in site-config render, so the column stays clean until real
// handles are supplied. `icon` is optional (phone/email have none).
function connectLinks(s: Social) {
  const out: {
    label: string;
    href: string;
    icon?: (p: { className?: string }) => JSX.Element;
  }[] = [];
  if (s.whatsapp)
    out.push({
      label: "WhatsApp",
      href: `https://wa.me/${s.whatsapp.replace(/[^\d]/g, "")}`,
      icon: WhatsAppIcon,
    });
  if (s.youtube)
    out.push({ label: "YouTube", href: s.youtube, icon: YouTubeIcon });
  if (s.facebook)
    out.push({ label: "Facebook", href: s.facebook, icon: FacebookIcon });
  if (s.phone)
    out.push({ label: s.phone, href: `tel:${s.phone.replace(/\s+/g, "")}` });
  if (s.email) out.push({ label: s.email, href: `mailto:${s.email}` });
  return out;
}

export function SiteFooter({
  contact,
  services = siteConfig.services,
}: {
  contact?: Social;
  /** Admin-saved schedule (see lib/site-settings.ts); static config if omitted. */
  services?: readonly PublicService[];
}) {
  const tf = useTranslations("footer");
  const ts = useTranslations("services");
  const th = useTranslations("hero");
  const tsite = useTranslations("site");
  const tc = useTranslations("contact");
  const tn = useTranslations("nav");
  const tnl = useTranslations("newsletter");
  const year = new Date().getFullYear();
  const links = connectLinks(contact ?? siteConfig.social);
  const locale = useLocale();

  return (
    <>
      {/* Solid accent invitation band, the theme's signature red panel above
          the dark footer. Repurposed from the reference's newsletter block to a
          working "plan a visit" call, so it stays functional without a backend. */}
      <section className="bg-accent text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-12 text-center sm:px-6 sm:py-14 lg:px-8">
          <p className="eyebrow text-lg text-white">{tsite("tagline")}</p>
          {/* Not a heading: this is the same invitation line as the hero H1, and
              repeating it as an <h2> on every page duplicated the site's primary
              heading and skewed the document outline. */}
          <p className="display text-balance text-3xl leading-tight sm:text-4xl">
            {th("heading")}
          </p>
          <Link
            href="/visit"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-accent shadow-lg shadow-ink/10 transition hover:bg-cloud"
          >
            {th("ctaPrimary")}
            <span aria-hidden>&rarr;</span>
          </Link>
        </div>
      </section>

      <footer className="no-print border-t border-ink/10 bg-ink text-cloud">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
        <div>
          <h2 className="mb-2 font-serif text-base">{tf("visitHeading")}</h2>
          <address className="text-sm not-italic leading-relaxed text-cloud/80">
            {siteConfig.address.line}
            <br />
            {siteConfig.address.city}
            <br />
            {siteConfig.address.country}
          </address>
        </div>

        <div>
          <h2 className="mb-2 font-serif text-base">{tf("servicesHeading")}</h2>
          <ul className="space-y-1 text-sm text-cloud/80">
            {services.map((s) => (
              <li key={s.serviceKey} className="flex justify-between gap-4">
                <span>
                  {ts(s.serviceKey)}
                  {s.online ? ` (${ts("online")})` : ""}
                </span>
                <span className="tabular-nums text-cloud/60">
                  {weekdayName(locale, s.weekday)} {s.time}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-2 font-serif text-base">{tf("connectHeading")}</h2>
          {links.length === 0 ? (
            <div>
              <p className="text-sm text-cloud/80">{tc("empty")}</p>
              <Link
                href="/contact"
                className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-cloud transition hover:text-white"
              >
                {tn("contact")}
                <span aria-hidden>&rarr;</span>
              </Link>
            </div>
          ) : (
            <ul className="space-y-2 text-sm text-cloud/80">
              {links.map((l) => {
                const Icon = l.icon;
                return (
                  <li key={l.label}>
                    <a
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel={
                        l.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="inline-flex items-center gap-2 transition hover:text-cloud"
                    >
                      {Icon ? <Icon className="h-5 w-5 flex-none" /> : null}
                      {l.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-cloud/10">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <h2 className="mb-1 font-serif text-base">{tnl("heading")}</h2>
          <p className="mb-3 max-w-md text-sm text-cloud/70">{tnl("intro")}</p>
          <NewsletterForm className="max-w-md" />
        </div>
      </div>

      <div className="border-t border-cloud/10">
        <div className="mx-auto max-w-6xl px-4 py-4 text-xs text-cloud/60 sm:px-6 lg:px-8">
          &copy; {year} {siteConfig.name}. {tf("rights")}
        </div>
      </div>
    </footer>
    </>
  );
}
