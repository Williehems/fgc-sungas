"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site-config";
import { SiteNav } from "@/components/site-nav";
import { LocaleSwitcher } from "@/components/locale-switcher";

// "My Religion" theme header: a fixed bar that sits transparent over the photo
// hero (and the dark slate page banners) at the top of the page, then switches
// to an opaque dark slate bar once the page is scrolled. Text stays white in
// both states, so the nav reads over the photo and over the slate alike. The
// primary CTA is the theme's solid accent DONATE-style pill. On phones the nav
// collapses behind a burger toggle.
export function SiteHeader() {
  const t = useTranslations();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // A solid backdrop is needed whenever the header is scrolled OR the mobile
  // menu is open, so the open panel never floats over the photo transparently.
  const solid = scrolled || menuOpen;

  return (
    <header
      className={`no-print fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid
          ? "bg-[#1f2a37]/95 shadow-lg shadow-ink/20 backdrop-blur"
          : "bg-transparent"
      }`}
    >
      {/* Skip link for screen reader and keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand-red focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:uppercase focus:text-white focus:shadow-lg focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Theme scrim: a soft top-to-transparent darkening behind the
          transparent nav so white links stay legible over bright hero
          regions. Cross-fades out (opacity, not a hard unmount) once the
          header goes solid slate. */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 to-transparent transition-opacity duration-300 ${
          solid ? "opacity-0" : "opacity-100"
        }`}
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 py-3 lg:gap-4">
          <Link
            href="/"
            className="flex min-h-[44px] shrink-0 items-center gap-2.5 transition hover:opacity-90"
            aria-label={siteConfig.name}
            onClick={() => setMenuOpen(false)}
          >
            <Image
              src="/church-logo.jpg"
              alt=""
              width={40}
              height={40}
              className="rounded-lg shadow-sm ring-1 ring-white/30"
              priority
            />
            <span className="display text-sm uppercase tracking-[0.14em] text-white sm:text-base">
              {siteConfig.shortName}
            </span>
          </Link>

          {/* xl, not lg: the eight-pill bar plus the locale switcher and the
              CTA overflows its container between 1024 and ~1250px, pushing
              the CTA off-screen. Tablets get the burger panel instead. */}
          <div className="hidden xl:block">
            <SiteNav />
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden xl:block">
              <LocaleSwitcher />
            </div>
            <Link href="/visit" className="btn-donate hidden sm:inline-flex">
              {t("hero.ctaPrimary")}
            </Link>
            {/* Burger toggle: phones/tablets only. 44x44px minimum touch target for mobile ergonomics */}
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? t("nav.closeMenu") : t("nav.menu")}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white ring-1 ring-white/25 transition hover:bg-white/10 active:scale-95 xl:hidden"
            >
              {menuOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile panel: vertical nav revealed by the burger, xl hides it. */}
        {menuOpen ? (
          <div id="mobile-nav" className="max-h-[calc(100dvh-4.75rem)] overflow-y-auto overscroll-contain border-t border-white/10 pb-5 pt-3 animate-in fade-in duration-200 xl:hidden">
            <div className="mb-3 flex border-b border-white/10 pb-3">
              <LocaleSwitcher onNavigate={() => setMenuOpen(false)} />
            </div>
            <SiteNav variant="mobile" onNavigate={() => setMenuOpen(false)} />
            <Link
              href="/visit"
              className="btn-donate mt-4 min-h-[44px] w-full justify-center text-center shadow-md sm:hidden"
              onClick={() => setMenuOpen(false)}
            >
              {t("hero.ctaPrimary")}
            </Link>
          </div>
        ) : null}
      </div>

      {/* 4-color hairline ribbon honoring the Foursquare logo (Cross Red, Cup Blue, Dove Gold, Crown Magenta) */}
      <div className="flex h-[2.5px] w-full" aria-hidden>
        <span className="w-1/4 bg-brand-red" />
        <span className="w-1/4 bg-brand-blue" />
        <span className="w-1/4 bg-brand-gold" />
        <span className="w-1/4 bg-brand-magenta" />
      </div>
    </header>
  );
}
