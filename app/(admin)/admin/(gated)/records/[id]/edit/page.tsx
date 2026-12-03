"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { AdminRecordForm, type RecordForm } from "@/components/admin-record-form";
import { useCsrfToken } from "@/components/admin-csrf";

export default function AdminRecordEdit({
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
  const [form, setForm] = useState<RecordForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/admin/api/records/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Record not found (${r.status})`);
        return r.json();
      })
      .then((data: RecordForm & { image_url?: string | null; video_url?: string | null }) => {
        // Normalize missing optional locales to empty strings for the editor.
        // `image_url` and `video_url` must be carried into the form state: the
        // PUT replaces the whole row, so omitting them erases the cover image
        // or the video on every save.
        const safe: RecordForm = {
          type: data.type,
          title: {
            en: data.title.en,
            yo: data.title.yo ?? "",
            pcm: data.title.pcm ?? "",
          },
          body: {
            en: data.body.en,
            yo: data.body.yo ?? "",
            pcm: data.body.pcm ?? "",
          },
          date: data.date,
          imageUrl: data.imageUrl ?? data.image_url ?? "",
          videoUrl: data.videoUrl ?? data.video_url ?? "",
        };
        setForm(safe);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
  }, [id]);

  async function onSave(patched: RecordForm) {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch(`/admin/api/records/${id}`, {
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
        router.replace(`/admin/records/${id}`);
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
        <h1 className="text-2xl font-display text-white">Edit record</h1>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/admin/records/${id}`}
            className="text-white/70 hover:text-brand-red"
          >
            ← View
          </Link>
          <Link
            href="/admin/records"
            className="text-white/70 hover:text-brand-red"
          >
            Records
          </Link>
        </div>
      </header>

      {form ? (
        <AdminRecordForm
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
          {loading ? "Loading…" : error || "Could not load record."}
        </p>
      )}
    </main>
  );
}
