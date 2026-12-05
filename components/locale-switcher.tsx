"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// A segmented control of real links, not a <select>. Two reasons: a native
// dropdown is the most dated element a page can carry, and links work before
// hydration (and get crawled per-language).
//
// Short codes keep it compact on a phone; the full language name is exposed to
// screen readers.
const shortLabel: Record<string, string> = {
  en: "EN",
  yo: "YO",
  pcm: "PCM",
};

export function LocaleSwitcher({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("localeSwitcher");
  const active = useLocale();
  // Locale-stripped, so switching keeps the visitor on the same page.
  const pathname = usePathname();

  return (
    <nav
      aria-label={t("label")}
      className="flex shrink-0 items-center gap-0.5 rounded-full border border-white/30 p-0.5"
    >
      {routing.locales.map((l) => {
        const isActive = l === active;
        return (
          <Link
            key={l}
            href={pathname}
            locale={l}
            onClick={onNavigate}
            aria-current={isActive ? "true" : undefined}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wider transition xl:min-h-[36px] xl:min-w-[36px] ${
              isActive
                ? "bg-white/20 text-white shadow-sm ring-1 ring-white/30"
                : "text-white/70 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span aria-hidden>{shortLabel[l] ?? l.toUpperCase()}</span>
            <span className="sr-only">{t(l)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
