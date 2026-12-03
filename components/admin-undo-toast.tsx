"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Inline undo affordance shown on list pages after a soft-delete redirect
 * (`?trashed=<id>`). Renders a 5s auto-dismissable bar with an Undo button that
 * POSTs the CSRF-protected restore endpoint, then reloads so the live row
 * re-appears. No JS means the row simply stays trashed (the server already
 * applied the delete), a graceful degradation.
 */
export function AdminUndoToast({
  kind,
  trashedId,
  csrfToken,
  seconds = 5,
}: {
  kind: "records" | "media" | "events" | "pictures";
  trashedId: string;
  csrfToken: string;
  seconds?: number;
}) {
  const [remaining, setRemaining] = useState(seconds);
  const [undoing, setUndoing] = useState(false);
  const router = useRouter();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    if (remaining <= 0) return;
    const t = window.setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [remaining, done]);

  if (done) return null;

  const verb =
    kind === "records"
      ? "record"
      : kind === "media"
        ? "media item"
        : kind === "events"
          ? "event"
          : "picture";

  async function undo() {
    setUndoing(true);
    const fd = new FormData();
    fd.set("csrf", csrfToken);
    await fetch(`/admin/api/${kind}/${trashedId}/restore`, {
      method: "POST",
      body: fd,
    });
    // Reload so the restored row re-enters the live list.
    router.push(`/admin/${kind}`);
    router.refresh();
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 flex items-center justify-between rounded-md bg-ink/5 px-4 py-2.5 text-sm text-ink"
    >
      <span>
        Moved {verb} to trash
        {remaining > 0 ? `. Undo in ${remaining}s` : ". Undo is no longer available"}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={undoing}
          onClick={undo}
          className="rounded-md bg-accent px-3 py-1 text-xs font-medium text-cloud hover:bg-brand-red/85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          {undoing ? "Restoring…" : "Undo"}
        </button>
        <button
          type="button"
          onClick={() => setDone(true)}
          className="rounded px-1.5 py-0.5 text-xs text-white/70 hover:bg-ink/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          aria-label="Dismiss toast"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
