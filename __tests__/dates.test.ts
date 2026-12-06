import { formatEventRange } from "../lib/dates";

describe("formatEventRange", () => {
  test("a same-day end repeats only the clock time", () => {
    const out = formatEventRange(
      "2026-12-20T15:00:00Z",
      "2026-12-20T18:30:00Z",
      "en",
    );
    expect(out).toContain("4:00 PM");
    expect(out).toContain("7:30 PM");
    expect(out.match(/December/g)?.length).toBe(1);
  });

  test("an end on another Lagos day keeps its full date", () => {
    const out = formatEventRange(
      "2026-12-20T22:00:00Z",
      "2026-12-21T01:00:00Z",
      "en",
    );
    expect(out.match(/December/g)?.length).toBe(2);
  });

  test("a missing or unreadable end falls back to the start alone", () => {
    const start = formatEventRange("2026-12-20T15:00:00Z", null, "en");
    const broken = formatEventRange(
      "2026-12-20T15:00:00Z",
      "not-a-date",
      "en",
    );
    expect(start).toBe(broken);
    expect(start).not.toContain(" - ");
  });
});
