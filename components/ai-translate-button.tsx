"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useCsrfToken } from "@/components/admin-csrf";

const TARGET_LABEL: Record<"yo" | "pcm", string> = {
  yo: "YO",
  pcm: "PCM",
};

/**
 * Drafts one locale of an admin field with Groq. The parent owns the field
 * value: `onTranslated` writes the draft, and `currentValue` lets the button
 * confirm before replacing text the editor already typed.
 */
export function AiTranslateButton({
  text,
  target,
  onTranslated,
  currentValue = "",
  className,
}: {
  /** English source text. The button is disabled while this is empty. */
  text: string;
  target: "yo" | "pcm";
  onTranslated: (value: string) => void;
  /** Existing target-language value, used for the overwrite confirmation. */
  currentValue?: string;
  className?: string;
}) {
  const csrfToken = useCsrfToken();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const source = text.trim();
  const label = TARGET_LABEL[target];

  async function handleClick() {
    if (!source || loading) return;
    if (currentValue.trim()) {
      const confirmed = window.confirm(
        `Replace the existing ${label} text with a new AI draft? The current ${label} text will be overwritten.`,
      );
      if (!confirmed) return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/admin/api/ai/translate", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ text: source, target }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        translation?: unknown;
        error?: unknown;
      };
      if (!res.ok) {
        const message =
          typeof body.error === "string"
            ? body.error
            : `Draft failed with status ${res.status}`;
        throw new Error(message);
      }
      if (typeof body.translation !== "string" || !body.translation.trim()) {
        throw new Error("The AI draft came back empty.");
      }
      onTranslated(body.translation.trim());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("mt-1", className)}>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading || !source}
        aria-busy={loading}
        className="inline-flex min-h-[24px] items-center text-xs text-white/70 underline hover:text-white/80 disabled:opacity-50 disabled:hover:text-white/70"
      >
        {loading ? "Drafting..." : `AI draft (${label})`}
      </button>
      {error && <p className="mt-0.5 text-xs text-brand-red">{error}</p>}
      <p className="mt-0.5 text-xs text-white/70">
        Machine draft. Review before saving.
      </p>
    </div>
  );
}
