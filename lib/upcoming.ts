export type Dated = {
  /** ISO instant, e.g. "2026-12-20T15:00:00Z". */
  event_date: string;
};

/**
 * Keep events that have not started, soonest first, capped at `limit`.
 *
 * The admin archive query returns newest-first, so the dashboard must sort
 * ascending before slicing; otherwise "Upcoming" lists the four farthest
 * events. Invalid dates are dropped rather than sorted to the top.
 */
export function sortUpcoming<T extends Dated>(
  events: T[],
  now: number,
  limit: number,
): T[] {
  return events
    .filter((event) => {
      const time = new Date(event.event_date).getTime();
      return Number.isFinite(time) && time >= now;
    })
    .sort(
      (a, b) =>
        new Date(a.event_date).getTime() - new Date(b.event_date).getTime(),
    )
    .slice(0, limit);
}
