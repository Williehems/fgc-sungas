// Event times are stored as instants (timestamptz) but edited by people who
// think in Lagos wall-clock time. Nigeria is UTC+1 all year (no DST), so a fixed
// offset is exact — the previous code round-tripped through `toISOString()`,
// which showed UTC in the admin input and saved the value as if it were local,
// shifting every event by one hour.
export const LAGOS_TZ = "Africa/Lagos";
const LAGOS_OFFSET = "+01:00";

/** ISO instant -> "YYYY-MM-DDTHH:mm" in Lagos time, for `<input type=datetime-local>`. */
export function toLagosInput(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: LAGOS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")}T${hour}:${get("minute")}`;
}

/**
 * "YYYY-MM-DDTHH:mm" (Lagos wall clock, no zone) -> ISO instant with an explicit
 * `+01:00` offset, so Postgres stores the intended moment regardless of the
 * server's own timezone.
 */
export function fromLagosInput(value: string): string {
  if (!value) return "";
  const parsed = new Date(`${value}:00${LAGOS_OFFSET}`);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
}
