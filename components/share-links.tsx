"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { WhatsAppIcon } from "@/components/social-icons";

/**
 * WhatsApp share + copy-link pair for a public page.
 *
 * `url` must be absolute (the server builds it from siteUrl), because the
 * WhatsApp text is assembled on render and a relative path would be useless
 * once it leaves the site. No backend: wa.me takes the whole message in the
 * query string, so this works even before hydration for the share half.
 */
export function ShareLinks({
  url,
  title,
  className = "",
}: {
  url: string;
  title: string;
  className?: string;
}) {
  const t = useTranslations("share");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard API needs a secure context; fall back to a temporary field.
      const el = document.createElement("textarea");
      el.value = url;
      el.setAttribute("readonly", "");
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  const message = `${title}\n${url}`;

  return (
    <div className={`no-print flex flex-wrap items-center gap-2 ${className}`}>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink"
      >
        <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
        {t("whatsapp")}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink"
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
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
        {copied ? t("copied") : t("copy")}
      </button>
    </div>
  );
}
