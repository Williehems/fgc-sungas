import type { Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/lib/site-config";
import { getContactSettings, getServices } from "@/lib/site-settings";
import { siteUrl } from "@/lib/site-url";
import { churchJsonLd } from "@/lib/church-json-ld";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { BackToTop } from "@/components/back-to-top";
import { PageFade } from "@/components/page-fade";
import { ServiceWorkerRegister } from "@/components/sw-register";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/playfair-display/wght-italic.css";
import "@fontsource-variable/noto-sans/wght.css";
import "@fontsource-variable/noto-serif/wght.css";
import "../../globals.css";

// Root layout for the public, locale-prefixed site. It owns <html>/<body> so the
// `lang` attribute can be the *requested* locale (previously a single root layout
// hardcoded lang="en" for /yo and /pcm too, a WCAG 3.1.1 and search-language
// signal). `/admin` has its own root layout; see app/(admin)/admin/layout.tsx.
//
// Display + accent faces: Poppins heads headings, Playfair Display drives
// eyebrows/meta. Fonts and globals live at app/ level but are imported by each
// root layout so both trees get identical styling.

const DESCRIPTION =
  "Foursquare Gospel Church, Sungas, Bariga, Lagos. Records, welcome messages, Thursday Bible Study and service times in English, Yorùbá and Pidgin.";

// Per-locale so canonical, hreflang alternates and og:locale are correct for
// each of the three language variants.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const ogLocale =
    locale === "yo" ? "yo_NG" : locale === "pcm" ? "pcm_NG" : "en_NG";

  return {
    metadataBase: new URL(siteUrl),
    title: { default: siteConfig.name, template: `%s | ${siteConfig.shortName}` },
    description: DESCRIPTION,
    applicationName: siteConfig.name,
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [l, `/${l}`])),
        "x-default": `/${routing.defaultLocale}`,
      },
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      title: siteConfig.name,
      description: DESCRIPTION,
      url: `/${locale}`,
      locale: ogLocale,
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.name,
      description: DESCRIPTION,
      images: ["/og.jpg"],
    },
    // iOS: opened from the home screen it runs without Safari chrome.
    appleWebApp: {
      capable: true,
      title: siteConfig.shortName,
      statusBarStyle: "default",
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Contact details are edited in /admin/settings. A short window keeps the
// footer, WhatsApp button and contact page close to the saved values.
export const revalidate = 60;

// Mobile browser chrome + Android status bar colour, matching the slate chrome.
export const viewport: Viewport = {
  themeColor: "#1C2B3A",
  colorScheme: "light",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }
  // Opt this layout into static rendering for the given locale.
  setRequestLocale(locale);
  const messages = await getMessages();
  const [contact, services] = await Promise.all([
    getContactSettings(),
    getServices(),
  ]);

  return (
    <html lang={locale}>
      <head>
        {/* The one genuine remote dependency is the embedded Google Map
            (components/map-embed.tsx). Per-locale canonicals/hreflang are in
            generateMetadata above; Church JSON-LD is locale-free. */}
        <link rel="preconnect" href="https://maps.google.com" />
        <link rel="dns-prefetch" href="https://maps.google.com" />
        <link rel="dns-prefetch" href="https://maps.app.goo.gl" />
        {/* Scroll-reveal starts at opacity 0 and the client hook adds the
            visible class. Without JavaScript that hook never runs, so a
            visitor on a broken or blocked bundle would see a half-empty page.
            This fallback shows every revealed block immediately. */}
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(churchJsonLd()) }}
        />
      </head>
      <body className="flex min-h-screen flex-col bg-white text-ink">
        <NextIntlClientProvider messages={messages}>
          <SiteHeader />
          {/* tabIndex -1 + id so the header's skip link can actually focus it. */}
          <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
            <PageFade>{children}</PageFade>
          </main>
          <SiteFooter contact={contact} services={services} />
          <WhatsAppButton locale={locale} contact={contact} />
          <BackToTop />
          <ServiceWorkerRegister />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

