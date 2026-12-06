import {
  lagosClock,
  liveServiceAt,
  parseClock,
  type ScheduledService,
} from "../lib/service-live";
import { siteConfig } from "../lib/site-config";

const services: ScheduledService[] = [
  { serviceKey: "sunday", weekday: 0, time: "8:00 AM", endTime: "12:00 PM" },
  { serviceKey: "midweek", weekday: 2, time: "6:00 PM" },
];

// Lagos is UTC+1, so 09:00 Lagos is 08:00Z on the same date.
const sundayNine = new Date("2026-12-06T08:00:00Z");

describe("parseClock", () => {
  test("reads 12-hour labels", () => {
    expect(parseClock("8:00 AM")).toBe(480);
    expect(parseClock("12:00 PM")).toBe(720);
    expect(parseClock("12:00 AM")).toBe(0);
    expect(parseClock("7:30 PM")).toBe(1170);
  });

  test("rejects anything unreadable", () => {
    expect(parseClock("8:00")).toBeNull();
    expect(parseClock("25:00 PM")).toBeNull();
    expect(parseClock("soon")).toBeNull();
  });
});

describe("lagosClock", () => {
  test("reads the weekday and time in Lagos, not the server zone", () => {
    expect(lagosClock(sundayNine)).toEqual({ weekday: 0, minutes: 540 });
    // Monday 00:30 Lagos is still Sunday in UTC.
    expect(lagosClock(new Date("2026-12-06T23:30:00Z"))).toEqual({
      weekday: 1,
      minutes: 30,
    });
  });
});

describe("liveServiceAt", () => {  test("finds the Sunday service inside its window", () => {
    expect(liveServiceAt(sundayNine, services)?.serviceKey).toBe("sunday");
  });

  test("the window starts at 8:00 and ends at 12:00 sharp", () => {
    expect(
      liveServiceAt(new Date("2026-12-06T07:00:00Z"), services)?.serviceKey,
    ).toBe("sunday"); // 08:00 Lagos
    expect(liveServiceAt(new Date("2026-12-06T06:59:00Z"), services)).toBeNull();
    expect(
      liveServiceAt(new Date("2026-12-06T10:59:00Z"), services)?.serviceKey,
    ).toBe("sunday"); // 11:59 Lagos
    expect(liveServiceAt(new Date("2026-12-06T11:00:00Z"), services)).toBeNull();
  });

  test("a service without an end time is never live", () => {
    expect(
      liveServiceAt(new Date("2026-12-08T18:30:00Z"), services),
    ).toBeNull();
  });

  test("a different weekday is not live", () => {
    expect(
      liveServiceAt(new Date("2026-12-07T09:00:00Z"), services),
    ).toBeNull();
  });

  test("a bad Date yields null", () => {
    expect(liveServiceAt(new Date("nope"), services)).toBeNull();
  });
});

// Guards the shipped config, not a fixture: if an end time is removed or a
// start moves, this fails instead of the site silently losing "On now".
describe("siteConfig services", () => {
  const byKey = (key: string) =>
    siteConfig.services.find((s) => s.serviceKey === key);

  test("Sunday worship is 8:00 AM to 12:00 PM", () => {
    expect(byKey("sunday")?.weekday).toBe(0);
    expect(byKey("sunday")?.time).toBe("8:00 AM");
    expect(byKey("sunday")?.endTime).toBe("12:00 PM");
  });

  test("Tuesday midweek is 6:00 PM to 8:00 PM", () => {
    expect(byKey("midweek")?.weekday).toBe(2);
    expect(byKey("midweek")?.time).toBe("6:00 PM");
    expect(byKey("midweek")?.endTime).toBe("8:00 PM");
  });

  test("Thursday Bible Study is 7:00 PM to 8:00 PM", () => {
    expect(byKey("bibleStudy")?.weekday).toBe(4);
    expect(byKey("bibleStudy")?.time).toBe("7:00 PM");
    expect(byKey("bibleStudy")?.endTime).toBe("8:00 PM");
  });

  test("the real config reports Sunday as live at 10:00 Lagos", () => {
    // 09:00Z is 10:00 in Lagos (UTC+1). 2026-12-06 is a Sunday.
    expect(
      liveServiceAt(new Date("2026-12-06T09:00:00Z"), siteConfig.services)
        ?.serviceKey,
    ).toBe("sunday");
  });

  test("Tuesday is live from 6:00 PM until 8:00 PM", () => {
    // 2026-12-08 is a Tuesday. 17:00Z = 18:00 Lagos, 19:00Z = 20:00 Lagos.
    expect(
      liveServiceAt(new Date("2026-12-08T17:00:00Z"), siteConfig.services)
        ?.serviceKey,
    ).toBe("midweek");
    expect(
      liveServiceAt(new Date("2026-12-08T18:59:00Z"), siteConfig.services)
        ?.serviceKey,
    ).toBe("midweek");
    expect(
      liveServiceAt(new Date("2026-12-08T16:59:00Z"), siteConfig.services),
    ).toBeNull();
    expect(
      liveServiceAt(new Date("2026-12-08T19:00:00Z"), siteConfig.services),
    ).toBeNull();
  });

  test("Thursday is live from 7:00 PM until 8:00 PM", () => {
    // 2026-12-10 is a Thursday. 18:00Z = 19:00 Lagos, 19:00Z = 20:00 Lagos.
    expect(
      liveServiceAt(new Date("2026-12-10T18:00:00Z"), siteConfig.services)
        ?.serviceKey,
    ).toBe("bibleStudy");
    expect(
      liveServiceAt(new Date("2026-12-10T18:59:00Z"), siteConfig.services)
        ?.serviceKey,
    ).toBe("bibleStudy");
    expect(
      liveServiceAt(new Date("2026-12-10T19:00:00Z"), siteConfig.services),
    ).toBeNull();
  });
});
