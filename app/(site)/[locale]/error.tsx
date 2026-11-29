"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

// Rendered inside the locale layout, so the header/footer stay visible and the
// visitor is not dropped on Next's stack-trace page.
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");

  useEffect(() => {
    // Keeps the digest visible to us without ever showing it to the visitor.
    console.error("Route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-[#1f2a37] px-4 pb-24 pt-32 text-center">
      <span className="mx-auto block h-1 w-14 rounded-full bg-accent" aria-hidden />
      <h1 className="display mt-6 text-balance text-3xl leading-tight text-white sm:text-4xl">
        {t("title")}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-balance text-lg text-white/70">
        {t("body")}
      </p>
      <button type="button" onClick={reset} className="btn-donate mt-8">
        {t("retry")}
      </button>
      {error.digest ? (
        <p className="mt-6 text-xs text-white/40">Ref: {error.digest}</p>
      ) : null}
    </div>
  );
}
