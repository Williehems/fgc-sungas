"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminRecordForm, type RecordForm } from "@/components/admin-record-form";
import { useCsrfToken } from "@/components/admin-csrf";

export default function AdminRecordEdit({ params }: { params: { id: string } }) {
  const router = useRouter();
  const csrfToken = useCsrfToken();
  const [form, setForm] = useState<RecordForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/admin/api/records/${params.id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Record not found (${r.status})`);
        return r.json();
      })
      .then((data: RecordForm & { image_url?: string | null }) => {
        // Normalize missing optional locales to empty strings for the editor.
        // `image_url` must be carried into the form state: the PUT replaces the
        // whole row, so omitting it erased the cover image on every save.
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
        };
        setForm(safe);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
  }, [params.id]);

  async function onSave(patched: RecordForm) {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch(`/admin/api/records/${params.id}`, {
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
        router.replace(`/admin/records/${params.id}`);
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
        <h1 className="text-2xl font-display text-ink">Edit record</h1>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/admin/records/${params.id}`}
            className="text-ink/60 hover:text-accent"
          >
            ← View
          </Link>
          <Link
            href="/admin/records"
            className="text-ink/60 hover:text-accent"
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
        <p className="text-sm text-ink/60">
          {loading ? "Loading…" : error || "Could not load record."}
        </p>
      )}
    </main>
  );
}
