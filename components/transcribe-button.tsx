"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Asks the server to transcribe this recording (Groq Whisper) and saves it.
 * The parent page is a server component, so router.refresh() is what brings
 * the new transcript into view.
 */
export function TranscribeButton({
  mediaId,
  csrfToken,
  hasTranscript,
}: {
  mediaId: string;
  csrfToken: string;
  hasTranscript: boolean;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    if (
      hasTranscript &&
      !window.confirm("Replace the saved transcript with a new one?")
    ) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/admin/api/media/${mediaId}/transcribe`, {
        method: "POST",
        headers: { "x-csrf-token": csrfToken },
      });
      const body = (await res.json().catch(() => ({}))) as {
        error?: unknown;
      };
      if (!res.ok) {
        throw new Error(
          typeof body.error === "string"
            ? body.error
            : `Transcription failed with status ${res.status}`,
        );
      }
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={run}
        disabled={loading}
        aria-busy={loading}
        className="inline-flex min-h-[32px] items-center rounded-lg border border-white/[0.12] px-3 py-1.5 text-xs font-medium text-white/80 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
      >
        {loading
          ? "Transcribing… this can take a minute"
          : hasTranscript
            ? "Transcribe again"
            : "Transcribe recording"}
      </button>
      <p className="mt-1 text-xs text-white/50">
        Machine transcript (Groq Whisper). It is published as-is, so read it
        before relying on it.
      </p>
      {error && (
        <p role="alert" className="mt-1 text-xs text-brand-red">
          {error}
        </p>
      )}
    </div>
  );
}
