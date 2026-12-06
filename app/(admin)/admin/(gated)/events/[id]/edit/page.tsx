"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { AdminEventForm, type EventForm } from "@/components/admin-event-form";
import { useCsrfToken } from "@/components/admin-csrf";
import { normalizeEventStatus } from "@/lib/event-status";

export default function AdminEventEdit({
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
  const [form, setForm] = useState<EventForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/admin/api/events/${id}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Event not found (${r.status})`);
        return r.json();
      })
      .then((data: EventForm & {
        image_url?: string | null;
        event_date?: string;
        ends_at?: string | null;
        status_note?: string | null;
      }) => {
        // The API returns the raw row: `event_date`/`image_url` are the real
        // fields. Both used to be dropped here, so the editor opened with a
        // blank date and the next save erased the cover image.
        const safe: EventForm = {
          title: {
            en: data.title.en,
            yo: data.title.yo ?? "",
            pcm: data.title.pcm ?? "",
          },
          description: data.description
            ? {
                en: data.description.en,
                yo: data.description.yo ?? "",
                pcm: data.description.pcm ?? "",
              }
            : null,
          eventDate: data.eventDate ?? data.event_date ?? "",
          endsAt: data.endsAt ?? data.ends_at ?? "",
          status: normalizeEventStatus(data.status),
          statusNote: data.statusNote ?? data.status_note ?? "",
          location: data.location ?? "",
          imageUrl: data.imageUrl ?? data.image_url ?? "",
        };
        setForm(safe);
        setLoading(false);
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      });
  }, [id]);

  async function onSave(patched: EventForm) {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch(`/admin/api/events/${id}`, {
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
        router.replace(`/admin/events/${id}`);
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
        <h1 className="text-2xl font-display text-white">Edit event</h1>
        <div className="flex gap-3 text-sm">
          <Link
            href={`/admin/events/${id}`}
            className="text-white/70 hover:text-brand-red"
          >
            ← View
          </Link>
          <Link href="/admin/events" className="text-white/70 hover:text-brand-red">
            Events
          </Link>
        </div>
      </header>

      {form ? (
        <AdminEventForm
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
          {loading ? "Loading…" : error || "Could not load event."}
        </p>
      )}
    </main>
  );
}
