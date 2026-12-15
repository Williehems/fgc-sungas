"use client";

import { useState } from "react";
import type { SubscriberRow } from "@/lib/queries";

function formatStamp(iso: string): string {
  // Lagos time on both server and client, so hydration cannot disagree.
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

/** Quote a CSV cell when it could break a column (comma, quote, newline). */
function csvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function AdminSubscribersList({
  initial,
  csrfToken,
}: {
  initial: SubscriberRow[];
  csrfToken: string;
}) {
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function remove(id: string) {
    setBusy(id);
    setError("");
    try {
      const res = await fetch("/admin/api/subscribers", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ id, action: "delete" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setItems((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setError("Could not remove the subscriber. Please retry.");
    } finally {
      setBusy(null);
    }
  }

  function exportCsv() {
    const csv = [
      "email,locale,subscribed_at",
      ...items.map((s) =>
        [csvCell(s.email), csvCell(s.locale), csvCell(s.created_at)].join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/70">
          {items.length} subscribed
        </span>
        <button
          type="button"
          onClick={exportCsv}
          disabled={items.length === 0}
          className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 transition hover:bg-white/85 disabled:opacity-40"
        >
          Export CSV
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm font-medium text-accent">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-8 text-center text-sm text-white/60">
          No subscribers yet. Signups from the footer will appear here.
        </p>
      ) : (
        <ul className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-white/[0.03]">
          {items.map((s) => (
            <li
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="break-all text-sm text-white/85">{s.email}</p>
                <p className="text-xs text-white/45">
                  {formatStamp(s.created_at)}
                  {s.locale !== "en" ? ` · ${s.locale}` : ""}
                </p>
              </div>
              <button
                type="button"
                disabled={busy === s.id}
                onClick={() => {
                  if (window.confirm(`Remove ${s.email} from the list?`)) {
                    remove(s.id);
                  }
                }}
                className="rounded-lg border border-accent/30 px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/10 disabled:opacity-50"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
