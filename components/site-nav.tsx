"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

// Client-side only so the current page can be highlighted. usePathname() from
// i18n/navigation is locale-stripped, so "/about" matches in all three locales.
export const navItems = [
  { key: "about", href: "/about" },
  { key: "beliefs", href: "/tenets" },
  { key: "records", href: "/records" },
  { key: "welcomeMessages", href: "/welcome-messages" },
  { key: "bibleStudy", href: "/bible-study" },
  { key: "hymns", href: "/hymns" },
  { key: "gallery", href: "/gallery" },
  { key: "events", href: "/events" },
  { key: "search", href: "/search" },
  { key: "give", href: "/give" },
  { key: "contact", href: "/contact" },
  { key: "visit", href: "/visit" },
] as const;

// Desktop keeps the 5 highest-traffic destinations as top-level pills and
// tucks the rest (plus "visit", which already has its own CTA button next to
// the nav) behind a "More" dropdown — 8 nav items read as a wall of pills
// otherwise.
const moreKeys = [
  "welcomeMessages",
  "hymns",
  "gallery",
  "search",
  "give",
  "contact",
] as const;
const desktopItems = navItems.filter(
  (i) => i.key !== "visit" && !moreKeys.includes(i.key as (typeof moreKeys)[number]),
);
const moreItems = navItems.filter((i) =>
  moreKeys.includes(i.key as (typeof moreKeys)[number]),
);

// "desktop" renders the theme's horizontal divider-tick bar (shown at lg+),
// with a "More" dropdown for the lower-traffic pages. "mobile" renders a
// full-width vertical stack inside the header's burger panel, with large tap
// targets; "visit" is left out there too since the panel already carries its
// own "Plan Your Visit" CTA button directly below the list. onNavigate lets
// the header close the panel when a link is followed.
export function SiteNav({
  variant = "desktop",
  onNavigate,
}: {
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLLIElement | null>(null);

  const isItemActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen]);

  if (variant === "mobile") {
    const mobileItems = navItems.filter((i) => i.key !== "visit");
    return (
      <nav aria-label="Mobile Navigation">
        <ul className="flex flex-col gap-1.5">
          {mobileItems.map((item) => {
            const isActive = isItemActive(item.href);
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-[48px] items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
                    isActive
                      ? "border-l-4 border-brand-red bg-white/15 pl-3.5 text-white ring-1 ring-white/20"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{t(item.key)}</span>
                  <span
                    className={`text-sm transition-transform ${
                      isActive ? "text-brand-red font-bold translate-x-0.5" : "text-white/40"
                    }`}
                    aria-hidden
                  >
                    &rarr;
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  const moreActive = moreItems.some((item) => isItemActive(item.href));

  return (
    <nav aria-label="Primary Navigation">
      <ul className="flex items-center gap-0.5 whitespace-nowrap">
        {desktopItems.map((item) => {
          const isActive = isItemActive(item.href);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative inline-flex items-center rounded-full px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? "bg-white/20 text-white shadow-sm ring-1 ring-white/30 after:absolute after:-bottom-1 after:left-1/2 after:h-1 after:w-1 after:-translate-x-1/2 after:rounded-full after:bg-brand-red after:content-['']"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {t(item.key)}
              </Link>
            </li>
          );
        })}

        <li ref={moreRef} className="relative">
          <button
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
            aria-expanded={moreOpen}
            aria-haspopup="true"
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
              moreOpen || moreActive
                ? "bg-white/20 text-white shadow-sm ring-1 ring-white/30"
                : "text-white/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            {t("more")}
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className={`transition-transform duration-200 ${moreOpen ? "rotate-180" : ""}`}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {moreOpen ? (
            <ul className="absolute right-0 top-full mt-2 min-w-[11rem] rounded-2xl bg-[#1f2a37] p-1.5 shadow-xl ring-1 ring-white/10">
              {moreItems.map((item) => {
                const isActive = isItemActive(item.href);
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`block rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors duration-150 ${
                        isActive
                          ? "bg-white/15 text-white"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </li>
      </ul>
    </nav>
  );
}
