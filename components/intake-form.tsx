"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";

const KINDS = ["prayer", "visitor", "contact"] as const;
type Kind = (typeof KINDS)[number];

const field =
  "mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20";

/**
 * The one public intake form: prayer request, first-time visitor or general
 * message. Posts JSON to /api/submissions (rate-limited, honeypotted) and
 * speaks the visitor's locale for labels.
 */
export function IntakeForm({ className = "" }: { className?: string }) {
  const t = useTranslations("intake");
  const locale = useLocale();
  const [kind, setKind] = useState<Kind>("prayer");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind,
          name: data.get("name") ?? "",
          contact: data.get("contact") ?? "",
          message: data.get("message") ?? "",
          website: data.get("website") ?? "",
          locale,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div
        className={`rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10 ${className}`}
      >
        <p className="flex items-start gap-2 text-sm font-medium text-ink">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 shrink-0 text-brand-goldDark"
            aria-hidden
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          {t("success")}
        </p>
        <button
          type="button"
          onClick={() => setState("idle")}
          className="mt-4 text-sm font-medium text-accent-dark underline-offset-4 hover:underline"
        >
          {t("sendAnother")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`rounded-3xl bg-white p-6 shadow-lg shadow-ink/5 ring-1 ring-ink/10 ${className}`}
    >
      <h2 className="display text-xl text-ink">{t("heading")}</h2>
      <p className="mt-1 text-sm text-ink/70">{t("intro")}</p>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium text-ink/80">
          {t("kindLabel")}
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {KINDS.map((k) => (
            <label
              key={k}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                kind === k
                  ? "border-accent bg-accent text-white"
                  : "border-ink/15 bg-white text-ink/70 hover:border-ink/30"
              }`}
            >
              <input
                type="radio"
                name="kind"
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
                className="sr-only"
              />
              {t(`kinds.${k}`)}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="intake-name" className="text-sm font-medium text-ink/80">
            {t("name")}
          </label>
          <input id="intake-name" name="name" maxLength={120} className={field} />
        </div>
        <div>
          <label
            htmlFor="intake-contact"
            className="text-sm font-medium text-ink/80"
          >
            {t("contact")}
          </label>
          <input
            id="intake-contact"
            name="contact"
            maxLength={200}
            className={field}
          />
          <p className="mt-1 text-xs text-ink/50">{t("contactHint")}</p>
        </div>
      </div>

      <div className="mt-4">
        <label
          htmlFor="intake-message"
          className="text-sm font-medium text-ink/80"
        >
          {t("message")}
        </label>
        <textarea
          id="intake-message"
          name="message"
          required
          minLength={2}
          maxLength={4000}
          rows={5}
          placeholder={t("messagePlaceholder")}
          className={field}
        />
      </div>

      {/* Honeypot: off-screen, never announced, irrelevant to real visitors. */}
      <div aria-hidden className="fixed -left-[9999px] top-0 h-0 w-0 overflow-hidden">
        <label htmlFor="intake-website">Website</label>
        <input id="intake-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state === "error" && (
        <p role="alert" className="mt-4 text-sm font-medium text-accent-dark">
          {t("error")}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "sending"}
        className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-md shadow-accent/25 transition hover:bg-accent-dark disabled:opacity-60"
      >
        {state === "sending" ? t("sending") : t("send")}
      </button>
    </form>
  );
}
