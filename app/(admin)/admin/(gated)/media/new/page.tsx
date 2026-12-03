"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminMediaForm, type MediaForm } from "@/components/admin-media-form";
import { useCsrfToken } from "@/components/admin-csrf";

const BLANK: MediaForm = {
  category: "welcome_message",
  title: { en: "", yo: "", pcm: "" },
  mediaUrl: "",
  description: null,
  date: new Date().toISOString().slice(0, 10),
};

export default function AdminMediaNew() {
  const router = useRouter();
  const csrfToken = useCsrfToken();
  const [form, setForm] = useState<MediaForm>(BLANK);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function onCreate() {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch("/admin/api/media", {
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
      router.replace(`/admin/media/${id}`);
    } catch (e) {
      setApiError(String(e));
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">New media</h1>
        <Link
          href="/admin/media"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Media
        </Link>
      </header>
      <AdminMediaForm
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
