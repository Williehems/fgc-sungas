"use client";

import { useState } from "react";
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
  }

  const input =
    "w-full rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
        <h2 className="text-lg font-semibold text-ink">
          {draft.id ? "Edit hymn" : "Add a hymn"}
        </h2>
        <p className="mt-1 text-sm text-white/70">
          English is required. Yoruba and Pidgin are optional and fall back to
          English when empty. Use blank lines between verses.
        </p>

        <div className="mt-4 grid gap-4">
          <label className="block text-sm font-medium text-ink">
            Hymn number (optional)
            <input
              type="number"
              value={draft.number}
              onChange={(e) => setDraft({ ...draft, number: e.target.value })}
              className={`${input} mt-1`}
            />
          </label>

          {(["en", "yo", "pcm"] as const).map((locale) => (
            <label key={locale} className="block text-sm font-medium text-ink">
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
            <label key={locale} className="block text-sm font-medium text-ink">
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
          <p className="mt-3 rounded-lg bg-brand-red/10 px-3 py-2 text-sm text-accent">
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
              onClick={() => setDraft(BLANK)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-white/70 hover:bg-white/[0.05]"
            >
              Cancel
            </button>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-ink">
          Hymns ({hymns.length})
        </h2>
        {hymns.length === 0 ? (
          <p className="rounded-xl bg-white/[0.03] p-6 text-center text-sm text-white/70 ring-1 ring-white/[0.06]">
            No hymns yet. Add one above.
          </p>
        ) : (
          <ul className="space-y-3">
            {hymns.map((hymn) => (
              <li
                key={hymn.id}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]"
              >
                <span className="min-w-8 text-sm tabular-nums text-white/70">
                  {hymn.number ?? "-"}
                </span>
                <span className="flex-1 font-medium text-ink">
                  {pickLocale(hymn.title, "en")}
                </span>
                <button
                  type="button"
                  onClick={() => edit(hymn)}
                  className="min-h-[24px] px-0.5 text-xs font-medium text-accent hover:underline"
                >
                  edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(hymn.id)}
                  className="min-h-[24px] px-0.5 text-xs font-medium text-accent hover:underline"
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
