import type { Metadata } from "next";
import Link from "next/link";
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
// retyped, so no new Yoruba or Pidgin text is invented here. One language is
// the heading; the other two are offered as links, which keeps a single h1 and
// a readable page instead of three stacked copies of the same message.

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const OTHERS = [
  { locale: "yo", label: "Yorùbá", cta: yo.notFound.cta },
  { locale: "pcm", label: "Pidgin", cta: pcm.notFound.cta },
];

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#1f2a37] font-sans text-white">
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
          <Link
            href="/en"
            className="display text-sm uppercase tracking-[0.2em] text-white/70 transition hover:text-white"
          >
            FGC Sungas
          </Link>
          <div className="mt-4 flex h-[3px] w-24 overflow-hidden rounded-full" aria-hidden>
            <span className="w-1/4 bg-brand-red" />
            <span className="w-1/4 bg-brand-blue" />
            <span className="w-1/4 bg-brand-gold" />
            <span className="w-1/4 bg-brand-magenta" />
          </div>

          <p className="display mt-10 text-5xl leading-none text-white/25" aria-hidden>
            404
          </p>

          <h1 className="display mt-4 text-balance text-3xl leading-tight text-white sm:text-4xl">
            {en.notFound.title}
          </h1>
          <p className="mt-4 max-w-md text-balance text-base leading-relaxed text-white/75">
            {en.notFound.body}
          </p>

          <Link
            href="/en"
            className="mt-8 inline-flex min-h-[48px] items-center justify-center rounded-full bg-accent px-7 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-black/20 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
          >
            {en.notFound.cta}
          </Link>

          <nav
            aria-label="Other languages"
            className="mt-10 w-full border-t border-white/10 pt-6"
          >
            <ul className="flex flex-wrap items-center justify-center gap-2">
              {OTHERS.map(({ locale, label, cta }) => (
                <li key={locale}>
                  <a
                    href={`/${locale}`}
                    lang={locale}
                    className="inline-flex min-h-[44px] items-center rounded-full px-4 text-sm font-medium text-brand-gold underline decoration-brand-gold/40 underline-offset-4 transition hover:bg-white/5"
                  >
                    {label}: {cta}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </main>
      </body>
    </html>
  );
}
