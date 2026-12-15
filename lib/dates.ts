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

export type EventStamp = {
  /** Day of the month, e.g. "20". */
  day: string;
  /** Short month, e.g. "Dec". Yorùbá may return a longer word. */
  month: string;
  /** Full weekday, e.g. "Sunday". */
  weekday: string;
  /** Lagos wall-clock time, e.g. "4:00 PM". */
  time: string;
};

/**
 * Split an event instant into the four pieces the homepage date stamp shows.
 * Every piece is formatted in Africa/Lagos, so the day cannot roll on a server
 * running in another timezone. Returns null for an unreadable instant.
 */
export function formatEventStamp(
  iso: string,
  locale: Locale,
): EventStamp | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;

  const tag = intlLocale[locale] ?? "en-NG";
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(tag, {
      ...options,
      timeZone: "Africa/Lagos",
    }).format(date);

  const timeFormatter = new Intl.DateTimeFormat(tag, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  });

  let time = timeFormatter.format(date);
  if (locale !== "yo") {
    const dayPeriod = timeFormatter
      .formatToParts(date)
      .find((piece) => piece.type === "dayPeriod")?.value;
    if (dayPeriod) time = time.replace(dayPeriod, dayPeriod.toUpperCase());
  }

  return {
    day: part({ day: "numeric" }),
    month: part({ month: "short" }),
    weekday: part({ weekday: "long" }),
    time,
  };
}

/**
 * Format an instant (an event's start) in Lagos time on a 12-hour clock, which
 * is the only time that matters to someone deciding whether they can be there.
 */
export function formatDateTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const formatter = new Intl.DateTimeFormat(intlLocale[locale] ?? "en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  });

  const formatted = formatter.format(date);

  // en-NG renders a lowercase day period ("4:00 pm"); the printed flyers and
  // the service times in lib/site-config.ts read "4:00 PM". Uppercase only the
  // day period, never the rest of the string. Yoruba is left alone: its day
  // period is a word ("Ọ̀sán" = afternoon), not an am/pm marker.
  if (locale === "yo") return formatted;

  const dayPeriod = formatter
    .formatToParts(date)
    .find((part) => part.type === "dayPeriod")?.value;

  if (!dayPeriod) return formatted;

  return formatted.replace(dayPeriod, dayPeriod.toUpperCase());
}

/**
 * Clock time only, in Lagos, on a 12-hour clock ("4:00 PM"). Same day-period
 * rule as `formatDateTime`: uppercase for English and Pidgin, leave Yorùbá's
 * word alone.
 */
export function formatTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  const formatter = new Intl.DateTimeFormat(intlLocale[locale] ?? "en-NG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  });

  let time = formatter.format(date);
  if (locale !== "yo") {
    const dayPeriod = formatter
      .formatToParts(date)
      .find((piece) => piece.type === "dayPeriod")?.value;
    if (dayPeriod) time = time.replace(dayPeriod, dayPeriod.toUpperCase());
  }
  return time;
}

/**
 * The calendar day of an instant, in Lagos time, formatted like `formatDay`.
 * For event lists: `event_date` is an instant, and slicing its ISO string would
 * show the UTC day, which is a day early for a late-evening Lagos programme.
 */
export function formatEventDay(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(intlLocale[locale] ?? "en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Lagos",
  }).format(date);
}

/** "YYYY-MM-DD" in Lagos time, used to tell whether two instants share a day. */
function lagosDay(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
}

/**
 * Start and end as one readable range. A same-day end only repeats the clock
 * time; an end on another Lagos day keeps its full date so a late programme
 * cannot be read as ending that evening. Missing or unreadable end falls back
 * to the start alone.
 */
export function formatEventRange(
  startIso: string,
  endIso: string | null | undefined,
  locale: Locale,
): string {
  const start = formatDateTime(startIso, locale);
  if (!endIso) return start;

  const endDate = new Date(endIso);
  if (Number.isNaN(endDate.getTime())) return start;

  const sameDay = lagosDay(startIso) === lagosDay(endIso);
  const end = sameDay
    ? formatTime(endIso, locale)
    : formatDateTime(endIso, locale);

  return `${start} - ${end}`;
}
