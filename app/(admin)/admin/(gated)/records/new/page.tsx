"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminRecordForm, type RecordForm } from "@/components/admin-record-form";
import { useCsrfToken } from "@/components/admin-csrf";

const BLANK: RecordForm = {
  type: "minutes",
  title: { en: "", yo: "", pcm: "" },
  body: { en: "", yo: "", pcm: "" },
  date: new Date().toISOString().slice(0, 10),
};

export default function AdminRecordNew() {
  const router = useRouter();
  const csrfToken = useCsrfToken();
  const [form, setForm] = useState<RecordForm>(BLANK);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  async function onCreate() {
    setSaving(true);
    setApiError(null);
    try {
      const res = await fetch("/admin/api/records", {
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
      router.replace(`/admin/records/${id}`);
    } catch (e) {
      setApiError(String(e));
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-display text-white">New record</h1>
        <Link
          href="/admin/records"
          className="inline-flex min-h-[24px] items-center text-sm text-white/70 hover:text-brand-red"
        >
          ← Records
        </Link>
      </header>
      <AdminRecordForm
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
