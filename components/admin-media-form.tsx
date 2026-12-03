"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Markdown } from "@/components/markdown";
import { useCsrfToken } from "@/components/admin-csrf";
import { AiTranslateButton } from "@/components/ai-translate-button";
import type { MediaCategory } from "@/lib/queries";
import type { Translatable } from "@/lib/i18n-content";

/** Shape exchanged between the admin media form and `/admin/api/media`. */
export type MediaForm = {
  category: MediaCategory;
  title: Translatable;
  /** Dropbox share URL (or null). Stored as-is; preview converts to a direct link. */
  mediaUrl: string;
  /** Optional per-locale description; null when no description is provided. */
  description: Translatable | null;
  /** "YYYY-MM-DD". */
  date: string;
};

const LOCALES: Array<"en" | "yo" | "pcm"> = ["en", "yo", "pcm"];
const CATEGORY_OPTIONS: Array<MediaCategory> = ["welcome_message", "whatsapp_recording"];
const CATEGORY_LABEL: Record<MediaCategory, string> = {
  welcome_message: "Welcome message",
  whatsapp_recording: "WhatsApp recording",
};

/**
 * Shared client editor for a `media` row. Controlled via `value`/`onChange`;
 * the parent owns the mutable draft and the persistence step (`onSave`),
 * which differs between POST (new) and PUT (edit).
 */
export function AdminMediaForm({
  value: form,
  onChange,
  saving,
  error,
  apiError,
  onSave,
  submitLabel = "Save",
}: {
  value: MediaForm;
  onChange: (value: MediaForm) => void;
  saving: boolean;
  error: string;
  apiError: string | null;
  onSave: (form: MediaForm) => Promise<void>;
  submitLabel?: string;
}) {
  const [preview, setPreview] = useState(false);
  const csrfToken = useCsrfToken();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      // "file" tells the upload route not to create a gallery picture row.
      fd.append("kind", "file");
      const res = await fetch("/admin/api/upload", {
        method: "POST",
        body: fd,
        headers: { "x-csrf-token": csrfToken },
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || `Upload failed with status ${res.status}`);
      }
      onChange({ ...form, mediaUrl: body.url });
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : String(err));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function setField(
    field: "title",
    locale: "en" | "yo" | "pcm",
    next: string,
  ) {
    const src = form[field];
    onChange({
      ...form,
      [field]: { en: src.en, yo: src.yo, pcm: src.pcm, [locale]: next },
    });
  }

  function setDescriptionField(
    locale: "en" | "yo" | "pcm",
    next: string,
  ) {
    const src = form.description ?? { en: "", yo: "", pcm: "" };
    onChange({
      ...form,
      description: { en: src.en, yo: src.yo, pcm: src.pcm, [locale]: next },
    });
  }

  function clearDescription() {
    onChange({ ...form, description: null });
  }

  function enableDescription() {
    onChange({ ...form, description: { en: "", yo: "", pcm: "" } });
  }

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
        <label
          htmlFor="category"
          className="block text-sm font-medium text-white"
        >
          Category
        </label>
        <select
          id="category"
          value={form.category}
          onChange={(e) =>
            onChange({ ...form, category: e.target.value as MediaCategory })
          }
          className="block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 focus:ring-brand-red/60"
        >
          {CATEGORY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABEL[c]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="block text-sm font-medium text-white">
          Title
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          {LOCALES.map((locale) => (
            <div key={locale} className="flex-1">
              <label
                htmlFor={`title-${locale}`}
                className="block text-xs text-white/70"
              >
                {locale.toUpperCase()}
              </label>
              <input
                id={`title-${locale}`}
                value={form.title[locale] ?? ""}
                onChange={(e) => setField("title", locale, e.target.value)}
                className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
              />
              {locale !== "en" && (
                <AiTranslateButton
                  text={form.title.en}
                  target={locale}
                  currentValue={form.title[locale] ?? ""}
                  onTranslated={(value) => setField("title", locale, value)}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <label htmlFor="mediaUrl" className="block text-sm font-medium text-white">
          Media URL
        </label>
        <input
          id="mediaUrl"
          value={form.mediaUrl ?? ""}
          onChange={(e) => onChange({ ...form, mediaUrl: e.target.value })}
          placeholder="https://www.dropbox.com/s/..."
          className="block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
        />
        <div className="flex flex-wrap items-center gap-3">
          <label
            className={cn(
              "cursor-pointer rounded-md bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white ring-1 ring-white/[0.08]",
              "hover:bg-white/10 focus-within:ring-2 focus-within:ring-brand-magenta/50",
              uploading && "pointer-events-none opacity-60",
            )}
          >
            <input
              type="file"
              accept="audio/*,application/pdf"
              className="sr-only"
              onChange={handleFileUpload}
              disabled={uploading}
            />
            {uploading ? "Uploading..." : "Upload audio or PDF"}
          </label>
          {uploadError && (
            <span className="text-xs text-brand-red">{uploadError}</span>
          )}
        </div>
        <p className="text-xs text-white/70">
          Paste a Dropbox share link, or upload an audio file or PDF. Uploaded
          files are stored securely and the link is filled in for you.
        </p>
      </div>

      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-white">
            Description (optional, Markdown)
          </label>
          <div className="flex items-center gap-3">
            {form.description ? (
              <>
                <button
                  type="button"
                  onClick={() => setPreview((v) => !v)}
                  className="inline-flex min-h-[24px] items-center text-xs font-medium text-white/70 hover:text-brand-red"
                >
                  {preview ? "Hide preview" : "Preview"}
                </button>
                <button
                  type="button"
                  onClick={clearDescription}
                  className="inline-flex min-h-[24px] items-center text-xs text-white/70 hover:text-brand-red underline"
                >
                  remove
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={enableDescription}
                className="inline-flex min-h-[24px] items-center text-xs text-white/70 hover:text-brand-red underline"
              >
                + add
              </button>
            )}
          </div>
        </div>

        {form.description && (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row">
              {LOCALES.map((locale) => (
                <div key={locale} className="flex-1">
                  <label
                    htmlFor={`description-${locale}`}
                    className="block text-xs text-white/70"
                  >
                    {locale.toUpperCase()}
                  </label>
                  <textarea
                    id={`description-${locale}`}
                    value={form.description?.[locale] ?? ""}
                    onChange={(e) => setDescriptionField(locale, e.target.value)}
                    rows={3}
                    className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 font-mono text-sm text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-blue/60"
                  />
                  {locale !== "en" && (
                    <AiTranslateButton
                      text={form.description?.en ?? ""}
                      target={locale}
                      currentValue={form.description?.[locale] ?? ""}
                      onTranslated={(value) =>
                        setDescriptionField(locale, value)
                      }
                    />
                  )}
                </div>
              ))}
            </div>
            {preview ? (
              <div
                className="rounded-md bg-white/[0.06] p-3 prose prose-sm prose-invert max-w-none ring-1 ring-white/[0.06]"
                aria-label="Markdown preview of English description"
              >
                <Markdown>{form.description?.en ?? ""}</Markdown>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 sm:max-w-xs">
        <div className="space-y-1">
          <label htmlFor="date" className="block text-sm font-medium text-white">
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
