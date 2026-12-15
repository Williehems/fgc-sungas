import {
  buildEventIcs,
  googleCalendarUrl,
  icsEscape,
  icsStamp,
} from "../lib/ics";

describe("icsStamp", () => {
  test("converts an ISO instant to a UTC stamp", () => {
    expect(icsStamp("2026-12-20T17:05:09Z")).toBe("20261220T170509Z");
  });

  test("returns an empty string for an unreadable instant", () => {
    expect(icsStamp("not a date")).toBe("");
  });
});

describe("icsEscape", () => {
  test("escapes commas, semicolons, backslashes and newlines", () => {
    expect(icsEscape("a,b;c\\d\ne")).toBe("a\\,b\\;c\\\\d\\ne");
  });
});

describe("buildEventIcs", () => {
  const now = new Date("2026-12-01T00:00:00Z");

  test("emits a CRLF calendar with the three-hour default end", () => {
    const ics = buildEventIcs(
      { id: "abc", title: "Carol, Night", start: "2026-12-20T17:00:00Z" },
      now,
    );
    expect(ics).toContain("BEGIN:VCALENDAR\r\n");
    expect(ics).toContain("DTSTART:20261220T170000Z\r\n");
    expect(ics).toContain("DTEND:20261220T200000Z\r\n");
    expect(ics).toContain("SUMMARY:Carol\\, Night\r\n");
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  test("uses the entered end and marks a cancelled event", () => {
    const ics = buildEventIcs(
      {
        id: "x",
        title: "T",
        start: "2026-12-20T17:00:00Z",
        end: "2026-12-20T18:30:00Z",
        cancelled: true,
      },
      now,
    );
    expect(ics).toContain("DTEND:20261220T183000Z");
    expect(ics).toContain("STATUS:CANCELLED");
  });
});

describe("googleCalendarUrl", () => {
  test("encodes the title and the start/end range", () => {
    const url = googleCalendarUrl({
      title: "Service",
      start: "2026-12-20T17:00:00Z",
    });
    expect(url).toContain("calendar.google.com");
    expect(url).toContain("text=Service");
    expect(url).toContain("dates=20261220T170000Z%2F20261220T200000Z");
  });
});
