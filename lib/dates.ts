import type { Locale } from "@/i18n/routing";

// Nigeria writes dates day-first, so every locale maps to a Nigerian tag. ICU
// carries Yoruba month names; Nigerian Pidgin ("pcm") has almost no date data,
// so it borrows Nigerian English, which reads naturally to a Pidgin speaker.
// Intl falls back silently on a tag it lacks data for rather than throwing.
const intlLocale: Record<Locale, string> = {
  en: "en-NG",
  yo: "yo-NG",
  pcm: "en-NG",
};

/**
 * Format a plain calendar date ("2026-08-20") with no timezone shift.
 *
 * Postgres `date` columns are read as text (see lib/queries.ts) precisely so
 * this stays a calendar date: passing one through a local-midnight Date object
 * moves the day for any non-zero offset, and Lagos is +1.
 */
export function formatDay(isoDay: string, locale: Locale): string {
  const [year, month, day] = isoDay.split("-").map(Number);
  if (!year || !month || !day) return isoDay;

  return new Intl.DateTimeFormat(intlLocale[locale] ?? "en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Format an instant (an event's start) in Lagos time, which is the only time
 * that matters to someone deciding whether they can be there.
 */
export function formatDateTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat(intlLocale[locale] ?? "en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Africa/Lagos",
  }).format(date);
}
