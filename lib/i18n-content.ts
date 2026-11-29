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
