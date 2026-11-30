import type { Locale } from "@/i18n/routing";

// Weekday labels come from the browser/Node locale data instead of new message
// keys, so no Yoruba or Pidgin wording is invented here. 2024-01-07 was a
// Sunday, which gives a fixed UTC anchor for every offset.
const BASE_SUNDAY_UTC = Date.UTC(2024, 0, 7);
const DAY_MS = 24 * 60 * 60 * 1000;

/** 0 = Sunday, 1 = Monday, ... 6 = Saturday. */
export function weekdayName(locale: string, weekday: number): string {
  const date = new Date(BASE_SUNDAY_UTC + weekday * DAY_MS);
  try {
    return new Intl.DateTimeFormat(locale as Locale, {
      weekday: "long",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en", {
      weekday: "long",
      timeZone: "UTC",
    }).format(date);
  }
}
