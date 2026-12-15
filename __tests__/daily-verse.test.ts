import { DAILY_VERSES, verseForDate } from "../lib/daily-verse";

describe("verseForDate", () => {
  test("everyone gets the same verse at any hour of the same UTC day", () => {
    const morning = new Date("2026-12-15T03:00:00Z");
    const night = new Date("2026-12-15T23:59:59Z");
    expect(verseForDate(morning)).toBe(verseForDate(night));
  });

  test("the verse moves on to the next entry the following day", () => {
    const today = verseForDate(new Date("2026-12-15T12:00:00Z"))!;
    const tomorrow = verseForDate(new Date("2026-12-16T12:00:00Z"))!;
    expect(tomorrow).not.toBe(today);
    expect(tomorrow.reference).not.toBe(today.reference);
  });

  test("the rotation wraps around the list", () => {
    const start = new Date("2026-12-15T12:00:00Z");
    const later = new Date(start.getTime() + DAILY_VERSES.length * 86400000);
    expect(verseForDate(later)).toBe(verseForDate(start));
  });

  test("stays in range for dates before 1970", () => {
    expect(verseForDate(new Date("1969-12-31T12:00:00Z"))).not.toBeNull();
  });

  test("returns null for an empty list", () => {
    expect(verseForDate(new Date(), [])).toBeNull();
  });
});
