import type { Metadata } from "next";
import en from "@/messages/en.json";
import yo from "@/messages/yo.json";
import pcm from "@/messages/pcm.json";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource-variable/playfair-display/wght.css";
import "@fontsource-variable/noto-sans/wght.css";
import "./globals.css";

// Global 404 for URLs that match no route at all. This app has two root layouts
// (public site and /admin), so Next cannot compose a shared not-found from a
// layout. `global-not-found` bypasses rendering and returns a real 404 status,
// which fixes the old "soft 404" where unknown URLs returned HTTP 200.
//
// The wording is read from the existing translation files instead of being
// retyped, so no new Yoruba or Pidgin text is invented here.

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const LANGS = [
  { locale: "en", label: "English", copy: en.notFound },
  { locale: "yo", label: "Yorùbá", copy: yo.notFound },
  { locale: "pcm", label: "Pidgin", copy: pcm.notFound },
];

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#1f2a37] font-sans text-white">
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-20 text-center">
          <span
            className="block h-1 w-14 rounded-full bg-brand-gold"
            aria-hidden
          />

          <p
            className="display mt-6 text-6xl text-white/20 sm:text-7xl"
            aria-hidden
          >
            404
          </p>

          <div className="mt-4 space-y-6">
            {LANGS.map(({ locale, label, copy }) => (
              <section key={locale} lang={locale}>
                <h1 className="display text-balance text-2xl leading-tight text-white sm:text-3xl">
                  {copy.title}
                </h1>
                <p className="mx-auto mt-2 max-w-md text-balance text-base text-white/70">
                  {copy.body}
                </p>
                <a
                  href={`/${locale}`}
                  className="mt-3 inline-block text-sm font-medium text-brand-gold underline underline-offset-4"
                >
                  {label}: {copy.cta}
                </a>
              </section>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}
