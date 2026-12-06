/**
 * Which weekly service, if any, is running right now.
 *
 * The site shows weekly gatherings from static config, not from the events
 * table. A service only counts as live when it has a confirmed end time, so a
 * wrong or missing end never produces a false "on now".
 */

export type ScheduledService = {
  serviceKey: string;
  /** 0 = Sunday ... 6 = Saturday. */
  weekday: number;
  /** Start, e.g. "8:00 AM". */
  time: string;
  /** End, e.g. "12:00 PM". Optional: only set where the church confirmed it. */
  endTime?: string;
};

const WEEKDAY_BY_NAME: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** Minutes since midnight for a label like "8:00 AM". Null when unreadable. */
export function parseClock(label: string): number | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label.trim());
  if (!match) return null;

  const rawHour = Number(match[1]);
  const minute = Number(match[2]);
  if (rawHour < 1 || rawHour > 12) return null;
  if (minute < 0 || minute > 59) return null;

  let hour = rawHour % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;

  return hour * 60 + minute;
}

/**
 * The current weekday and minute of the day in Lagos, regardless of where the
 * server runs. Uses Intl rather than a fixed +1 offset so a future change in
 * the zone rules cannot silently shift the answer.
 */
export function lagosClock(now: Date): {
  weekday: number;
  minutes: number;
} {
  if (Number.isNaN(now.getTime())) {
    return { weekday: -1, minutes: NaN };
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const part = (type: string) =>
    parts.find((piece) => piece.type === type)?.value ?? "";

  const weekdayName = part("weekday");
  const weekday = WEEKDAY_BY_NAME[weekdayName] ?? -1;
  const hour = Number(part("hour"));
  const minute = Number(part("minute"));

  if (!Number.isFinite(hour) || !Number.isFinite(minute)) {
    return { weekday, minutes: NaN };
  }
  return { weekday, minutes: hour * 60 + minute };
}

/**
 * The service on now, or null. The end is exclusive: at 12:00 PM sharp the
 * 8:00 AM to 12:00 PM service is over. A cross-midnight window is ignored
 * rather than guessed.
 */
export function liveServiceAt<T extends ScheduledService>(
  now: Date,
  services: readonly T[],
): T | null {
  const { weekday, minutes } = lagosClock(now);
  if (weekday < 0 || !Number.isFinite(minutes)) return null;

  for (const service of services) {
    if (service.weekday !== weekday || !service.endTime) continue;
    const start = parseClock(service.time);
    const end = parseClock(service.endTime);
    if (start === null || end === null || end <= start) continue;
    if (minutes >= start && minutes < end) return service;
  }

  return null;
}
