"use client";

import { useMemo, useRef, useState } from "react";
import type { HymnRow } from "@/lib/queries";
import { pickLocale } from "@/lib/i18n-content";

type Draft = {
  id: string | null;
  number: string;
  title: { en: string; yo: string; pcm: string };
  lyrics: { en: string; yo: string; pcm: string };
};

const BLANK: Draft = {
  id: null,
  number: "",
  title: { en: "", yo: "", pcm: "" },
  lyrics: { en: "", yo: "", pcm: "" },
};

export function AdminHymnsManager({
  initialHymns,
  csrfToken,
}: {
  initialHymns: HymnRow[];
  csrfToken: string;
}) {
  const [hymns, setHymns] = useState<HymnRow[]>(initialHymns);
  const [draft, setDraft] = useState<Draft>(BLANK);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [query, setQuery] = useState("");
  const formRef = useRef<HTMLElement>(null);

  async function refresh() {
    const res = await fetch("/admin/api/hymns", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { hymns: HymnRow[] };
      setHymns(data.hymns);
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    const payload = {
      id: draft.id ?? undefined,
      number: draft.number,
      title: draft.title,
      lyrics: draft.lyrics,
    };
    const res = await fetch("/admin/api/hymns", {
      method: draft.id ? "PUT" : "POST",
      headers: { "content-type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setError((await res.text()) || "Save failed.");
      setSaving(false);
      return;
    }
    await refresh();
    setDraft(BLANK);
    setFormOpen(false);
    setSaving(false);
  }

  async function remove(id: string) {
    if (!window.confirm("Move this hymn to the trash?")) return;
    setError(null);
    const res = await fetch("/admin/api/hymns", {
      method: "POST",
      headers: { "content-type": "application/json", "x-csrf-token": csrfToken },
      body: JSON.stringify({ action: "delete", id }),
    });
    if (!res.ok) {
      setError((await res.text()) || "Delete failed.");
      return;
    }
    await refresh();
  }

  function edit(hymn: HymnRow) {
    setDraft({
      id: hymn.id,
      number: hymn.number == null ? "" : String(hymn.number),
      title: {
        en: hymn.title.en ?? "",
        yo: hymn.title.yo ?? "",
        pcm: hymn.title.pcm ?? "",
      },
      lyrics: {
        en: hymn.lyrics.en ?? "",
        yo: hymn.lyrics.yo ?? "",
        pcm: hymn.lyrics.pcm ?? "",
      },
    });
    setFormOpen(true);
    window.setTimeout(() => formRef.current?.scrollIntoView({ block: "start" }), 0);
  }

  const filteredHymns = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return hymns;
    return hymns.filter((h) => {
      const haystack = [
        h.number == null ? "" : String(h.number),
        h.title.en ?? "",
        h.title.yo ?? "",
        h.title.pcm ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [hymns, query]);

  const input =
    "w-full rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

  return (
    <div className="space-y-8">
      {formOpen && (
      <section ref={formRef} className="rounded-xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {draft.id ? "Edit hymn" : "Add a hymn"}
            </h2>
            <p className="mt-1 text-sm text-white/70">
              English is required. Yoruba and Pidgin are optional and fall back to
              English when empty. Use blank lines between verses.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFormOpen(false);
              setDraft(BLANK);
            }}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/[0.05] hover:text-white"
          >
            Close
          </button>
        </div>

        <div className="mt-4 grid gap-4">
          <label className="block text-sm font-medium text-white">
            Hymn number (optional)
            <input
              type="number"
              value={draft.number}
              onChange={(e) => setDraft({ ...draft, number: e.target.value })}
              className={`${input} mt-1`}
            />
          </label>

          {(["en", "yo", "pcm"] as const).map((locale) => (
            <label key={locale} className="block text-sm font-medium text-white">
              Title ({locale})
              <input
                value={draft.title[locale]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    title: { ...draft.title, [locale]: e.target.value },
                  })
                }
                className={`${input} mt-1`}
              />
            </label>
          ))}

          {(["en", "yo", "pcm"] as const).map((locale) => (
            <label key={locale} className="block text-sm font-medium text-white">
              Lyrics ({locale})
              <textarea
                rows={6}
                value={draft.lyrics[locale]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    lyrics: { ...draft.lyrics, [locale]: e.target.value },
                  })
                }
                className={`${input} mt-1 font-mono`}
              />
            </label>
          ))}
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-brand-red/20 px-3 py-2 text-sm text-white ring-1 ring-brand-red/30">
            {error}
          </p>
        )}

        <div className="mt-4 flex gap-3">
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : draft.id ? "Save changes" : "Add hymn"}
          </button>
          {draft.id && (
            <button
              type="button"
              onClick={() => {
                setDraft(BLANK);
                setFormOpen(false);
              }}
              className="rounded-lg px-4 py-2 text-sm font-medium text-white/70 hover:bg-white/[0.05]"
            >
              Cancel
            </button>
          )}
        </div>
      </section>
      )}

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">
            Hymns ({hymns.length})
          </h2>
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-none">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hymns…"
              aria-label="Search hymns"
              className="min-w-0 flex-1 rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-white/45 focus:border-brand-red focus:outline-none focus:ring-2 focus:ring-brand-red/30 sm:w-56 sm:flex-none"
            />
            <button
              type="button"
              onClick={() => {
                setDraft(BLANK);
                setFormOpen(true);
                window.setTimeout(() => formRef.current?.scrollIntoView({ block: "start" }), 0);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-red/90"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden>
                <path strokeLinecap="round" d="M12 5v14M5 12h14" />
              </svg>
              Add hymn
            </button>
          </div>
        </div>
        {hymns.length === 0 ? (
          <p className="rounded-xl bg-white/[0.03] p-6 text-center text-sm text-white/70 ring-1 ring-white/[0.06]">
            No hymns yet. Use Add hymn to create the first one.
          </p>
        ) : filteredHymns.length === 0 ? (
          <p className="rounded-xl bg-white/[0.03] p-6 text-center text-sm text-white/70 ring-1 ring-white/[0.06]">
            No hymns match “{query}”. Clear the search to see all {hymns.length}.
          </p>
        ) : (
          <ul className="space-y-3">
            {filteredHymns.map((hymn) => (
              <li
                key={hymn.id}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]"
              >
                <span className="min-w-8 text-sm tabular-nums text-white/70">
                  {hymn.number ?? "-"}
                </span>
                <span className="flex-1 font-medium text-white">
                  {pickLocale(hymn.title, "en")}
                </span>
                <button
                  type="button"
                  onClick={() => edit(hymn)}
                  className="min-h-[24px] px-0.5 text-xs font-medium text-brand-red hover:underline"
                >
                  edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(hymn.id)}
                  className="min-h-[24px] px-0.5 text-xs font-medium text-brand-red hover:underline"
                >
                  delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
