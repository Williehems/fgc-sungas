"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { AdminImagePicker } from "@/components/admin-image-picker";
import { AiTranslateButton } from "@/components/ai-translate-button";
import { Markdown } from "@/components/markdown";
import { fromLagosInput, toLagosInput } from "@/lib/datetime";
import type { Translatable } from "@/lib/i18n-content";
import type { EventStatus } from "@/lib/event-status";

/** Shape exchanged between the admin event form and `/admin/api/events`. */
export type EventForm = {
  title: Translatable;
  description: Translatable | null;
  /** ISO instant (`YYYY-MM-DDTHH:MM` for datetime-local). */
  eventDate: string;
  /** ISO instant, or empty when the organiser did not enter an end time. */
  endsAt?: string;
  /** Lifecycle. Missing reads as scheduled. */
  status?: EventStatus;
  /** Optional short note shown next to the status on the public page. */
  statusNote?: string;
  location?: string;
  imageUrl?: string;
};

const LOCALES: Array<"en" | "yo" | "pcm"> = ["en", "yo", "pcm"];

/**
 * Shared client editor for an `events` row. Controlled via `value`/`onChange`;
 * the parent owns the mutable draft and the persistence step (`onSave`),
 * which differs between POST (new) and PUT (edit).
 */
export function AdminEventForm({
  value: form,
  onChange,
  saving,
  error,
  apiError,
  onSave,
  submitLabel = "Save",
}: {
  value: EventForm;
  onChange: (value: EventForm) => void;
  saving: boolean;
  error: string;
  apiError: string | null;
  onSave: (form: EventForm) => Promise<void>;
  submitLabel?: string;
}) {
  const [preview, setPreview] = useState(false);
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
                    rows={4}
                    className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 font-mono text-sm text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-goldDark/60"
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
      {/* Image Picker for event cover */}
      <div className="space-y-1">
        <label className="block text-sm font-medium text-white">Cover Image</label>
        <AdminImagePicker
          value={form.imageUrl ?? ""}
          onChange={(url) => onChange({ ...form, imageUrl: url })}
          category="event"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label
            htmlFor="eventDate"
            className="block text-sm font-medium text-white"
          >
            Event date &amp; time
          </label>
          <input
            id="eventDate"
            type="datetime-local"
            value={form.eventDate ? toLagosInput(form.eventDate) : ""}
            onChange={(e) =>
              onChange({ ...form, eventDate: fromLagosInput(e.target.value) })
            }
            className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 focus:ring-brand-red/60"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label
              htmlFor="endsAt"
              className="block text-sm font-medium text-white"
            >
              End time (optional)
            </label>
            {form.endsAt ? (
              <button
                type="button"
                onClick={() => onChange({ ...form, endsAt: "" })}
                className="inline-flex min-h-[24px] items-center text-xs text-white/70 underline hover:text-brand-red"
              >
                clear
              </button>
            ) : null}
          </div>
          <input
            id="endsAt"
            type="datetime-local"
            value={form.endsAt ? toLagosInput(form.endsAt) : ""}
            onChange={(e) =>
              onChange({
                ...form,
                endsAt: e.target.value ? fromLagosInput(e.target.value) : "",
              })
            }
            className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 focus:ring-brand-red/60"
          />
          <p className="text-xs text-white/55">
            Left empty, the event stays listed for three hours after it starts.
          </p>
        </div>

        <div className="space-y-1">
          <label htmlFor="location" className="block text-sm font-medium text-white">
            Location
          </label>
          <input
            id="location"
            value={form.location ?? ""}
            onChange={(e) => onChange({ ...form, location: e.target.value })}
            placeholder="e.g. Fellowship Hall"
            className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="status" className="block text-sm font-medium text-white">
            Status
          </label>
          <select
            id="status"
            value={form.status ?? "scheduled"}
            onChange={(e) =>
              onChange({ ...form, status: e.target.value as EventStatus })
            }
            className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 focus:ring-brand-red/60"
          >
            <option value="scheduled">Scheduled</option>
            <option value="cancelled">Cancelled</option>
            <option value="postponed">Postponed</option>
          </select>
        </div>
      </div>

      <div className="space-y-1">
        <label
          htmlFor="statusNote"
          className="block text-sm font-medium text-white"
        >
          Status note (optional)
        </label>
        <input
          id="statusNote"
          value={form.statusNote ?? ""}
          onChange={(e) => onChange({ ...form, statusNote: e.target.value })}
          maxLength={160}
          placeholder="e.g. New date to be announced"
          className="mt-1 block w-full rounded-md bg-white/[0.06] px-3 py-2 text-white ring-1 ring-white/10 placeholder:text-white/55 focus:ring-brand-red/60"
        />
        <p className="text-xs text-white/55">
          Shown on the public page under a Cancelled or Postponed label. Leave
          empty for a default line.
        </p>
      </div>

      <div className="sm:max-w-xs">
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
    </form>
  );
}
