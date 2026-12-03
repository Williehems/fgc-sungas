"use client";

import { useState } from "react";
import type { LeaderRow } from "@/lib/queries";
import { pickLocale } from "@/lib/i18n-content";

type Draft = {
  id: string | null;
  name: string;
  role: { en: string; yo: string; pcm: string };
  bio: { en: string; yo: string; pcm: string };
  photo: string;
  sortOrder: string;
};

const BLANK: Draft = {
  id: null,
  name: "",
  role: { en: "", yo: "", pcm: "" },
  bio: { en: "", yo: "", pcm: "" },
  photo: "",
  sortOrder: "0",
};

export function AdminLeadersManager({
  initialLeaders,
  csrfToken,
}: {
  initialLeaders: LeaderRow[];
  csrfToken: string;
}) {
  const [leaders, setLeaders] = useState<LeaderRow[]>(initialLeaders);
  const [draft, setDraft] = useState<Draft>(BLANK);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/admin/api/leaders", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { leaders: LeaderRow[] };
      setLeaders(data.leaders);
    }
  }

  async function save() {
    setSaving(true);
    setError(null);
    const payload = {
      id: draft.id ?? undefined,
      name: draft.name,
      role: draft.role,
      bio: draft.bio,
      photo: draft.photo,
      sortOrder: draft.sortOrder,
    };
    const res = await fetch("/admin/api/leaders", {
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
    if (!window.confirm("Move this leader to the trash?")) return;
    setError(null);
    const res = await fetch("/admin/api/leaders", {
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

  function edit(leader: LeaderRow) {
    setDraft({
      id: leader.id,
      name: leader.name,
      role: {
        en: leader.role.en ?? "",
        yo: leader.role.yo ?? "",
        pcm: leader.role.pcm ?? "",
      },
      bio: {
        en: leader.bio.en ?? "",
        yo: leader.bio.yo ?? "",
        pcm: leader.bio.pcm ?? "",
      },
      photo: leader.photo ?? "",
      sortOrder: String(leader.sort_order),
    });
  }

  const input =
    "w-full rounded-lg border border-white/[0.10] bg-white/[0.03] px-3 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30";

  return (
    <div className="space-y-8">
      <section className="rounded-xl bg-white/[0.03] p-5 ring-1 ring-white/[0.06]">
        <h2 className="text-lg font-semibold text-white">
          {draft.id ? "Edit leader" : "Add a leader"}
        </h2>
        <p className="mt-1 text-sm text-white/70">
          English is required. Yoruba and Pidgin are optional and fall back to
          English when empty.
        </p>

        <div className="mt-4 grid gap-4">
          <label className="block text-sm font-medium text-white">
            Name
            <input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className={`${input} mt-1`}
            />
          </label>

          {(["en", "yo", "pcm"] as const).map((locale) => (
            <label key={locale} className="block text-sm font-medium text-white">
              Role ({locale})
              <input
                value={draft.role[locale]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    role: { ...draft.role, [locale]: e.target.value },
                  })
                }
                className={`${input} mt-1`}
              />
            </label>
          ))}

          {(["en", "yo", "pcm"] as const).map((locale) => (
            <label key={locale} className="block text-sm font-medium text-white">
              Bio ({locale})
              <textarea
                rows={4}
                value={draft.bio[locale]}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bio: { ...draft.bio, [locale]: e.target.value },
                  })
                }
                className={`${input} mt-1`}
              />
            </label>
          ))}

          <label className="block text-sm font-medium text-white">
            Photo URL (optional)
            <input
              value={draft.photo}
              onChange={(e) => setDraft({ ...draft, photo: e.target.value })}
              className={`${input} mt-1`}
            />
          </label>

          <label className="block text-sm font-medium text-white">
            Sort order (lower shows first)
            <input
              type="number"
              value={draft.sortOrder}
              onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })}
              className={`${input} mt-1`}
            />
          </label>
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
            {saving ? "Saving..." : draft.id ? "Save changes" : "Add leader"}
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
        <h2 className="mb-3 text-lg font-semibold text-white">
          Leaders ({leaders.length})
        </h2>
        {leaders.length === 0 ? (
          <p className="rounded-xl bg-white/[0.03] p-6 text-center text-sm text-white/70 ring-1 ring-white/[0.06]">
            No leaders yet. Add one above.
          </p>
        ) : (
          <ul className="space-y-3">
            {leaders.map((leader) => (
              <li
                key={leader.id}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]"
              >
                <span className="min-w-8 text-sm tabular-nums text-white/70">
                  {leader.sort_order}
                </span>
                <span className="flex-1">
                  <span className="block font-medium text-white">
                    {leader.name}
                  </span>
                  <span className="block text-sm text-white/70">
                    {pickLocale(leader.role, "en")}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => edit(leader)}
                  className="text-xs font-medium text-brand-red hover:underline"
                >
                  edit
                </button>
                <button
                  type="button"
                  onClick={() => remove(leader.id)}
                  className="text-xs font-medium text-brand-red hover:underline"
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
