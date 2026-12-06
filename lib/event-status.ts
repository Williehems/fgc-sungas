/**
 * Event lifecycle shared by the public site, the admin lists and the tests.
 *
 * `status` is a plain text column with a CHECK constraint, so a row written
 * before this column existed reads back as `scheduled`, never as an alarm.
 */

export type EventStatus = "scheduled" | "cancelled" | "postponed";

export const EVENT_STATUSES: readonly EventStatus[] = [
  "scheduled",
  "cancelled",
  "postponed",
];

/**
 * Unknown, empty or missing values read as scheduled. A cancelled service has
 * to be set deliberately; a database surprise must not announce a cancellation.
 */
export function normalizeEventStatus(
  value: string | null | undefined,
): EventStatus {
  return value === "cancelled" || value === "postponed" ? value : "scheduled";
}

/**
 * How long an event is treated as running when no end time was entered. This
 * is the same three-hour grace window `listEvents()` used before end times
 * existed, so an event never vanishes from the page while it is happening.
 */
export const EVENT_GRACE_MS = 3 * 60 * 60 * 1000;

type Dated = {
  /** ISO instant. */
  event_date: string;
  /** ISO instant, or null when the organiser did not enter an end time. */
  ends_at?: string | null;
};

/**
 * The instant an event stops being live, in epoch milliseconds. Prefers the
 * entered end time, falls back to start + three hours. NaN when the start is
 * unreadable, which callers treat as "not live".
 */
export function eventEndsAt(event: Dated): number {
  if (event.ends_at) {
    const entered = new Date(event.ends_at).getTime();
    if (Number.isFinite(entered)) return entered;
  }
  const start = new Date(event.event_date).getTime();
  return Number.isFinite(start) ? start + EVENT_GRACE_MS : NaN;
}

/** True once the event has ended, or when its start cannot be read. */
export function isEventFinished(event: Dated, now: number): boolean {
  const end = eventEndsAt(event);
  return !Number.isFinite(end) || end <= now;
}

/** True when the event has already started but not yet ended. */
export function isEventHappening(event: Dated, now: number): boolean {
  const start = new Date(event.event_date).getTime();
  return (
    Number.isFinite(start) && start <= now && !isEventFinished(event, now)
  );
}
