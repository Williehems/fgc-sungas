import { EVENT_GRACE_MS } from "@/lib/event-status";

// RFC 5545 helpers for the one-event calendar feed at
// /[locale]/events/[id]/calendar. Kept dependency-free and pure so the
// escaping and date conversion are unit-testable.

const pad = (n: number) => String(n).padStart(2, "0");

/** ISO instant -> UTC stamp "20261220T170000Z". "" when unreadable. */
export function icsStamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return (
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T` +
    `${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
  );
}

/** Escape a text value: backslash, semicolon, comma and newlines. */
export function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Fold a content line at 75 octets, continuation lines start with a space. */
function fold(line: string): string {
  if (line.length <= 75) return line;
  const parts = [line.slice(0, 75)];
  let rest = line.slice(75);
  while (rest.length) {
    parts.push(" " + rest.slice(0, 74));
    rest = rest.slice(74);
  }
  return parts.join("\r\n");
}

export type IcsEvent = {
  id: string;
  title: string;
  description?: string;
  location?: string;
  /** ISO instant. */
  start: string;
  /** ISO instant; omitted means the three-hour grace window. */
  end?: string | null;
  url?: string;
  cancelled?: boolean;
};

/** A complete VCALENDAR holding one VEVENT. CRLF line endings per spec. */
export function buildEventIcs(event: IcsEvent, now = new Date()): string {
  const start = icsStamp(event.start);
  const endMs = event.end
    ? new Date(event.end).getTime()
    : new Date(event.start).getTime() + EVENT_GRACE_MS;
  const end = icsStamp(new Date(endMs).toISOString());

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FGC Sungas//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.id}@fgc-sungas`,
    `DTSTAMP:${icsStamp(now.toISOString())}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${icsEscape(event.title)}`,
    event.description ? `DESCRIPTION:${icsEscape(event.description)}` : "",
    event.location ? `LOCATION:${icsEscape(event.location)}` : "",
    event.url ? `URL:${event.url}` : "",
    `STATUS:${event.cancelled ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);

  return lines.map(fold).join("\r\n") + "\r\n";
}

/** A "add to Google Calendar" template URL for the same event. */
export function googleCalendarUrl(event: {
  title: string;
  description?: string;
  location?: string;
  start: string;
  end?: string | null;
}): string {
  const endMs = event.end
    ? new Date(event.end).getTime()
    : new Date(event.start).getTime() + EVENT_GRACE_MS;
  const dates = `${icsStamp(event.start)}/${icsStamp(new Date(endMs).toISOString())}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates,
  });
  if (event.description) params.set("details", event.description);
  if (event.location) params.set("location", event.location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
