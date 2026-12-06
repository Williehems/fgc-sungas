"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminEventForm, type EventForm } from "@/components/admin-event-form";
import { useCsrfToken } from "@/components/admin-csrf";

const BLANK: EventForm = {
  title: { en: "", yo: "", pcm: "" },
  description: null,
  // Full ISO instant; the form renders it in Lagos wall-clock time.
  eventDate: new Date().toISOString(),
  endsAt: "",
  status: "scheduled",
  statusNote: "",
  location: "",
};

export default function AdminEventNew() {
  const router = useRouter();
  const csrfToken = useCsrfToken();
  const [form, setForm] = useState<EventForm>(BLANK);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function onCreate() {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch("/admin/api/events", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const body = await res.text();
        setApiError(`Create failed: ${body}`);
        setSaving(false);
        return;
      }
      const { id } = (await res.json()) as { id: string };
      router.replace(`/admin/events/${id}`);
    } catch (e) {
      setApiError(String(e));
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">New event</h1>
        <Link
          href="/admin/events"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Events
        </Link>
      </header>
      <AdminEventForm
        value={form}
        onChange={setForm}
        saving={saving}
        error=""
        apiError={apiError}
        onSave={onCreate}
        submitLabel="Create"
      />
    </main>
  );
}
