"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { AdminMediaForm, type MediaForm } from "@/components/admin-media-form";
import { useCsrfToken } from "@/components/admin-csrf";

export default function AdminMediaEdit({
  params,
}: {
  // Next.js 16 hands page params over as a Promise; React's use() unwraps it
  // in a client component. Reading params.id directly returned undefined and
  // the page rendered the not-found screen.
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const csrfToken = useCsrfToken();
  const [form, setForm] = useState<MediaForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/admin/api/media/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Media not found (${r.status})`);
        return r.json();
      })
      .then((data: MediaForm & { media_url?: string | null }) => {
        // Normalize missing optional locales to empty strings for the editor.
        // The API returns the raw DB row, so the snake_case `media_url` is the
        // authoritative field — reading only `mediaUrl` loaded an empty box and
        // the next save wrote null over the recording link.
        const safe: MediaForm = {
          category: data.category,
          title: {
            en: data.title.en,
            yo: data.title.yo ?? "",
            pcm: data.title.pcm ?? "",
          },
          mediaUrl: data.mediaUrl ?? data.media_url ?? "",
          description: data.description
            ? {
                en: data.description.en,
                yo: data.description.yo ?? "",
                pcm: data.description.pcm ?? "",
              }
            : null,
          date: data.date,
        };
        setForm(safe);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
  }, [id]);

  async function onSave(patched: MediaForm) {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch(`/admin/api/media/${id}`, {
        method: "PUT",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(patched),
      });
      if (!res.ok) {
        const body = await res.text();
        setApiError(`Update failed: ${body}`);
      } else {
        router.replace(`/admin/media/${id}`);
      }
    } catch (e) {
      setApiError(String(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">Edit media</h1>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/admin/media/${id}`}
            className="text-white/70 hover:text-brand-red"
          >
            ← View
          </Link>
          <Link href="/admin/media" className="text-white/70 hover:text-brand-red">
            Media
          </Link>
        </div>
      </header>

      {form ? (
        <AdminMediaForm
          value={form}
          onChange={setForm}
          saving={saving}
          error={error}
          apiError={apiError}
          onSave={onSave}
          submitLabel="Save changes"
        />
      ) : (
        <p className="text-sm text-white/70">
          {loading ? "Loading…" : error || "Could not load media."}
        </p>
      )}
    </main>
  );
}
