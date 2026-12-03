"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Markdown } from "@/components/markdown";
import { AdminImagePicker } from "@/components/admin-image-picker";
import { AiTranslateButton } from "@/components/ai-translate-button";
import type { RecordType } from "@/lib/queries";
import type { Translatable } from "@/lib/i18n-content";

/** Shape exchanged between the admin forms and `/admin/api/records`. */
export type RecordForm = {
  type: RecordType;
  title: Translatable;
  body: Translatable;
  /** "YYYY-MM-DD". */
  date: string;
  imageUrl?: string;
  videoUrl?: string;
};

const LOCALES: Array<"en" | "yo" | "pcm"> = ["en", "yo", "pcm"];
const TYPE_OPTIONS: Array<RecordType> = ["minutes", "report", "other"];
const TYPE_LABEL: Record<RecordType, string> = {
  minutes: "Minutes",
  report: "Report",
  other: "Other",
};

/**
 * Shared client editor for a `records` row. Controlled via `value`/`onChange`;
 * the parent owns the mutable draft (new = blank template, edit = fetched row)
 * and the persistence step (`onSave`), which differs between POST and PUT.
 */
export function AdminRecordForm({
  value: form,
  onChange,
  saving,
  error,
  apiError,
  onSave,
  submitLabel = "Save",
}: {
  value: RecordForm;
  onChange: (value: RecordForm) => void;
  saving: boolean;
  error: string;
  apiError: string | null;
  onSave: (form: RecordForm) => Promise<void>;
  submitLabel?: string;
}) {
  function setField(
    field: "title" | "body",
    locale: "en" | "yo" | "pcm",
    next: string,
  ) {
    const src = form[field];
    onChange({
      ...form,
      [field]: { en: src.en, yo: src.yo, pcm: src.pcm, [locale]: next },
    });
  }

  // Markdown live-preview toggle for the body field (source of truth = en).
  const [preview, setPreview] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await onSave(form);
      }}
      className="space-y-6"
    >
      {apiError && (
        <p className="rounded-md bg-brand-red/20 px-3 py-2 text-sm text-white ring-1 ring-brand-red/30">
          {apiError}
        </p>
      )}
      {error && <p className="text-sm text-brand-red">{error}</p>}

      <div className="space-y-1">
        <label htmlFor="type" className="block text-sm font-medium text-white">
          Type
        </label>
        <select
          id="type"
          value={form.type}
          onChange={(e) =>
            onChange({ ...form, type: e.target.value as RecordType })
          }
          className="block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 focus:ring-brand-red/60"
        >
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {TYPE_LABEL[t]}
            </option>
          ))}
        </select>
      </div>

      {(["title", "body"] as const).map((field) => (
        <div key={field} className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-white">
              {field === "title" ? "Title" : "Body (Markdown)"}
            </label>
            {field === "body" ? (
              <button
                type="button"
                onClick={() => setPreview((v) => !v)}
                className="inline-flex min-h-[24px] items-center text-xs font-medium text-white/70 hover:text-brand-red"
              >
                {preview ? "Hide preview" : "Preview"}
              </button>
            ) : null}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            {LOCALES.map((locale) => (
              <div key={locale} className="flex-1">
                <label
                  htmlFor={`${field}-${locale}`}
                  className="block text-xs text-white/70"
                >
                  {locale.toUpperCase()}
                </label>
                {field === "body" ? (
                  <textarea
                    id={`${field}-${locale}`}
                    value={form[field][locale] ?? ""}
                    onChange={(e) => setField(field, locale, e.target.value)}
                    rows={5}
                    className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 font-mono text-sm text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
                  />
                ) : (
                  <input
                    id={`${field}-${locale}`}
                    value={form[field][locale] ?? ""}
                    onChange={(e) => setField(field, locale, e.target.value)}
                    className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
                  />
                )}
                {locale !== "en" ? (
                  <AiTranslateButton
                    text={form[field].en ?? ""}
                    target={locale}
                    currentValue={form[field][locale] ?? ""}
                    onTranslated={(value) => setField(field, locale, value)}
                  />
                ) : null}
              </div>
            ))}
          </div>
          {field === "body" && preview ? (
            <div
              className="rounded-md bg-white/[0.06] p-3 prose prose-sm prose-invert max-w-none"
              aria-label="Markdown preview of English body"
            >
              <Markdown>{form.body.en ?? ""}</Markdown>
            </div>
          ) : null}
        </div>
      ))}

      <AdminImagePicker
        value={form.imageUrl ?? ""}
        onChange={(url) => onChange({ ...form, imageUrl: url })}
        label="Sermon Cover / Speaker Photo (optional)"
        category="sermon"
        helperText="Upload a sermon cover graphic or speaker portrait for this record."
      />

      <div className="space-y-1">
        <label htmlFor="videoUrl" className="block text-sm font-medium text-white">
          Sermon Video URL (optional)
        </label>
        <input
          id="videoUrl"
          type="url"
          value={form.videoUrl ?? ""}
          onChange={(e) => onChange({ ...form, videoUrl: e.target.value })}
          placeholder="https://archive.org/download/item/file.mp4"
          className="block w-full rounded-md bg-white/[0.06] px-3 py-2 text-sm text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
        />
        <p className="text-xs text-white/70">
          Direct MP4 link, for example an Internet Archive item file. Leave it
          empty when this record has no video.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:max-w-xs">
        <div className="space-y-1">
          <label
            htmlFor="date"
            className="block text-sm font-medium text-white"
          >
            Date
          </label>
          <input
            id="date"
            type="date"
            value={form.date}
            onChange={(e) => onChange({ ...form, date: e.target.value })}
            className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 focus:ring-brand-red/60"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={saving}
            className={cn(
              "w-full rounded-md bg-brand-blue px-4 py-2 text-sm font-medium text-cloud",
              "hover:bg-brand-blue/85 focus:ring-2 focus:ring-brand-blue/40",
              "disabled:opacity-60",
            )}
          >
            {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
}
