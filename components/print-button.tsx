"use client";

import { useTranslations } from "next-intl";

/**
 * Opens the browser's print dialog (which also offers "Save as PDF").
 *
 * Printed pages are styled by the @media print block in app/globals.css: the
 * fixed header, footer, floating buttons and this button itself opt out with
 * .no-print, and scroll-revealed content is forced visible.
 */
export function PrintButton({ className = "" }: { className?: string }) {
  const t = useTranslations("common");

  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={`no-print inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink ${className}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M6 9V2h12v7" />
        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <rect x="6" y="14" width="12" height="8" />
      </svg>
      {t("print")}
    </button>
  );
}
