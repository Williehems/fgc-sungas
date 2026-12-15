"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";

// Feature detection without a setState-in-effect: the server snapshot is
// always false (no button in the HTML), and the client snapshot is the real
// capability check, so hydration matches and the button appears afterwards.
const noSubscribe = () => () => {};
function hasSpeech() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * "Listen to this page" via the browser's speech synthesis.
 *
 * Renders nothing on the server or when the browser has no voices (older
 * Firefox), so the button never appears dead. The text is passed in already
 * flattened (see lib/plain-text) so this component stays presentation-only.
 */
export function ReadAloud({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const t = useTranslations("readAloud");
  const locale = useLocale();
  const supported = useSyncExternalStore(noSubscribe, hasSpeech, () => false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!supported || !text.trim()) return null;

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className={`no-print inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 text-xs font-medium text-ink/80 shadow-sm transition hover:bg-cloud hover:text-ink ${className}`}
    >
      {speaking ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <rect x="6" y="5" width="4" height="14" rx="1" />
          <rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>
      ) : (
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
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19 5a10 10 0 0 1 0 14" />
        </svg>
      )}
      {speaking ? t("stop") : t("listen")}
    </button>
  );
}
