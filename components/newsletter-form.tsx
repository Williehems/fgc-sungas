"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

/**
 * Footer newsletter signup: one email field posting to /api/newsletter.
 * Success and "already subscribed" are both a calm confirmation; only a real
 * failure shows an error.
 */
export function NewsletterForm({ className = "" }: { className?: string }) {
  const t = useTranslations("newsletter");
  const locale = useLocale();
  const [state, setState] = useState<
    "idle" | "sending" | "done" | "error"
  >("idle");
  const [already, setAlready] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: data.get("email") ?? "",
          website: data.get("website") ?? "",
          locale,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json().catch(() => ({}))) as { added?: boolean };
      setAlready(body.added === false);
      form.reset();
      setState("done");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className={`text-sm text-cloud/85 ${className}`} role="status">
        {already ? t("already") : t("thanks")}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className={className}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          {t("emailLabel")}
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder={t("placeholder")}
          className="min-h-[44px] w-full rounded-full border border-cloud/20 bg-cloud/10 px-4 text-sm text-cloud placeholder:text-cloud/50 focus:border-cloud/50 focus:outline-none focus:ring-2 focus:ring-cloud/20"
        />
        {/* Honeypot: off-screen, never announced. */}
        <div aria-hidden className="fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden">
          <label htmlFor="newsletter-website">Website</label>
          <input id="newsletter-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <button
          type="submit"
          disabled={state === "sending"}
          className="min-h-[44px] shrink-0 rounded-full bg-white px-5 text-sm font-semibold text-ink transition hover:bg-cloud disabled:opacity-60"
        >
          {state === "sending" ? t("sending") : t("subscribe")}
        </button>
      </div>
      {state === "error" && (
        <p role="alert" className="mt-2 text-sm font-medium text-brand-gold">
          {t("error")}
        </p>
      )}
    </form>
  );
}
