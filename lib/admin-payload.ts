import { z } from "zod";
import type { Translatable } from "@/lib/i18n-content";

/** JSON response helper shared by the content admin routes. */
export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

/**
 * Accept a translatable field from the admin form. English is required; Yoruba
 * and Pidgin are kept only when non-empty, so pickLocale falls back cleanly.
 */
export function sanitizeTranslatable(value: unknown): Translatable | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.en !== "string" || record.en.trim().length === 0) {
    return null;
  }
  const out: Translatable = { en: record.en };
  for (const locale of ["yo", "pcm"] as const) {
    const text = record[locale];
    if (typeof text === "string" && text.trim().length > 0) {
      out[locale] = text;
    }
  }
  return out;
}

/** Optional whole number from a form field, or null. */export function optionalInteger(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return Math.trunc(value);
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number.parseInt(value, 10);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

/**
 * Optional http(s) link from an admin form. An empty string means "not set",
 * so clearing the field removes the stored value. Anything that is not an
 * absolute http or https URL is rejected, which keeps other schemes out of the
 * src attribute that the public video player renders.
 */
export const OptionalHttpUrl = z
  .string()
  .trim()
  .refine((value) => {
    if (value === "") return true;
    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a full http or https link")
  .optional()
  .nullable();
