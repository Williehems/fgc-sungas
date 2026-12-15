"use client";

import { useState } from "react";
import type { SubmissionRow } from "@/lib/queries";

type Filter = "open" | "handled" | "all";
type Action = "handle" | "reopen" | "delete";

const KIND_LABEL: Record<string, string> = {
  prayer: "Prayer",
  visitor: "New visitor",
  contact: "Message",
};

const KIND_STYLE: Record<string, string> = {
  prayer: "bg-brand-gold/15 text-brand-gold ring-brand-gold/30",
  visitor: "bg-brand-blue/15 text-brand-blue ring-brand-blue/30",
  contact: "bg-white/[0.06] text-white/70 ring-white/10",
};

function formatStamp(iso: string): string {
  // Lagos time on both server and client, so hydration cannot disagree.
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(new Date(iso));
}

export function AdminSubmissionsInbox({
  initial,
  csrfToken,
}: {
  initial: SubmissionRow[];
  csrfToken: string;
}) {
  const [items, setItems] = useState(initial);
  const [filter, setFilter] = useState<Filter>("open");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function act(id: string, action: Action) {
    setBusy(id);
    setError("");
    try {
      const res = await fetch("/admin/api/submissions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ id, action }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setItems((prev) =>
        action === "delete"
          ? prev.filter((s) => s.id !== id)
          : prev.map((s) =>
              s.id === id
                ? {
                    ...s,
                    handled_at:
                      action === "handle" ? new Date().toISOString() : null,
                  }
                : s,
            ),
      );
    } catch {
      setError("Action failed. Please retry.");
    } finally {
      setBusy(null);
    }
  }

  const openCount = items.filter((s) => !s.handled_at).length;
  const shown = items.filter((s) =>
    filter === "all" ? true : filter === "open" ? !s.handled_at : !!s.handled_at,
  );

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "open", label: "Open", count: openCount },
    { key: "handled", label: "Handled", count: items.length - openCount },
    { key: "all", label: "All", count: items.length },
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            aria-pressed={filter === tab.key}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filter === tab.key
                ? "bg-white text-neutral-900"
                : "bg-white/[0.06] text-white/70 hover:bg-white/[0.1] hover:text-white"
            }`}
          >
            {tab.label}
            <span className="ml-1.5 tabular-nums opacity-60">{tab.count}</span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="mb-4 text-sm font-medium text-accent">
          {error}
        </p>
      )}

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-white/[0.08] bg-white/[0.03] px-5 py-8 text-center text-sm text-white/60">
          {filter === "open"
            ? "Nothing waiting. New messages from the site will appear here."
            : "Nothing here yet."}
        </p>
      ) : (
        <ul className="space-y-3">
          {shown.map((s) => (
            <li
              key={s.id}
              className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4"
            >
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ${
                    KIND_STYLE[s.kind] ?? KIND_STYLE.contact
                  }`}
                >
                  {KIND_LABEL[s.kind] ?? s.kind}
                </span>
                <span className="text-xs text-white/50">
                  {formatStamp(s.created_at)}
                </span>
                {s.handled_at && (
                  <span className="text-xs text-white/40">Handled</span>
                )}
                {s.locale !== "en" && (
                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] uppercase text-white/50">
                    {s.locale}
                  </span>
                )}
              </div>

              <p className="mt-2.5 whitespace-pre-line break-words text-sm text-white/85">
                {s.message}
              </p>

              {(s.name || s.contact) && (
                <p className="mt-2 text-xs text-white/55">
                  {s.name && <span>{s.name}</span>}
                  {s.name && s.contact && <span> · </span>}
                  {s.contact && (
                    <span className="text-white/70">{s.contact}</span>
                  )}
                </p>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {s.handled_at ? (
                  <button
                    type="button"
                    disabled={busy === s.id}
                    onClick={() => act(s.id, "reopen")}
                    className="rounded-lg border border-white/[0.1] px-3 py-1.5 text-xs font-medium text-white/70 transition hover:bg-white/[0.05] hover:text-white disabled:opacity-50"
                  >
                    Reopen
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy === s.id}
                    onClick={() => act(s.id, "handle")}
                    className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-neutral-900 transition hover:bg-white/85 disabled:opacity-50"
                  >
                    Mark handled
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy === s.id}
                  onClick={() => {
                    if (window.confirm("Delete this message for good?")) {
                      act(s.id, "delete");
                    }
                  }}
                  className="rounded-lg border border-accent/30 px-3 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/10 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
