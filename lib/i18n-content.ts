import type { Locale } from "@/i18n/routing";

// A translatable JSONB field as stored in the DB: always has English, may have
// Yoruba / Pidgin. `pickLocale` reads it with English fallback.
export type Translatable = { en: string } & Partial<Record<Locale, string>>;

/**
 * Pick the value for the active locale from a translatable field, falling back
 * to English whenever the yo/pcm value is missing or blank. Returns "" only if
 * even English is absent (shouldn't happen for well-formed content).
 */
export function pickLocale(
  field: Partial<Record<Locale, string | null | undefined>> | null | undefined,
  locale: Locale,
): string {
  if (!field) return "";
  const value = field[locale];
  if (typeof value === "string" && value.trim().length > 0) return value;
  return field.en ?? "";
}

/** Every locale the site publishes content in; English is the source. */
export const CONTENT_LOCALES = ["en", "yo", "pcm"] as const;

/**
 * Locales besides English where any of the given fields is missing or blank.
 *
 * The admin uses this to flag content that still reads as English-only on the
 * Yoruba and Pidgin pages (pickLocale silently falls back, which is right for
 * visitors but hides the gap from the editor).
 */
export function missingTranslations(
  ...fields: Array<
    Partial<Record<Locale, string | null | undefined>> | null | undefined
  >
): Locale[] {
  return CONTENT_LOCALES.filter(
    (locale) =>
      locale !== "en" &&
      fields.some((field) => !field?.[locale]?.trim()),
  );
}
