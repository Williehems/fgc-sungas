import {
  EVENT_GRACE_MS,
  eventEndsAt,
  isEventFinished,
  isEventHappening,
  normalizeEventStatus,
} from "../lib/event-status";

const start = "2026-12-20T15:00:00Z"; // 4:00 PM Lagos
const threeHoursLater = Date.parse(start) + EVENT_GRACE_MS;

describe("normalizeEventStatus", () => {
  test("known lifecycle values pass through", () => {
    expect(normalizeEventStatus("cancelled")).toBe("cancelled");
    expect(normalizeEventStatus("postponed")).toBe("postponed");
    expect(normalizeEventStatus("scheduled")).toBe("scheduled");
  });

  test("missing, empty and unknown values read as scheduled", () => {
    expect(normalizeEventStatus(null)).toBe("scheduled");
    expect(normalizeEventStatus(undefined)).toBe("scheduled");
    expect(normalizeEventStatus("")).toBe("scheduled");
    expect(normalizeEventStatus("Cancelled")).toBe("scheduled");
    expect(normalizeEventStatus("archived")).toBe("scheduled");
  });
});

describe("eventEndsAt", () => {
  test("an entered end time wins over the grace window", () => {
    expect(
      eventEndsAt({ event_date: start, ends_at: "2026-12-20T18:30:00Z" }),
    ).toBe(Date.parse("2026-12-20T18:30:00Z"));
  });

  test("no end time falls back to start plus three hours", () => {
    expect(eventEndsAt({ event_date: start, ends_at: null })).toBe(
      threeHoursLater,
    );
    expect(eventEndsAt({ event_date: start })).toBe(threeHoursLater);
  });

  test("an unreadable end time falls back to the grace window", () => {
    expect(eventEndsAt({ event_date: start, ends_at: "not-a-date" })).toBe(
      threeHoursLater,
    );
  });

  test("an unreadable start is NaN, never a live event", () => {
    expect(Number.isNaN(eventEndsAt({ event_date: "not-a-date" }))).toBe(true);
  });
});

describe("isEventFinished / isEventHappening", () => {
  test("an event is live from its start until its end", () => {
    expect(isEventFinished({ event_date: start }, Date.parse(start) - 1)).toBe(
      false,
    );
    expect(isEventFinished({ event_date: start }, Date.parse(start))).toBe(
      false,
    );
    expect(isEventFinished({ event_date: start }, threeHoursLater)).toBe(true);
  });

  test("a long event stays live past the default grace window", () => {
    const event = { event_date: start, ends_at: "2026-12-21T03:00:00Z" };
    expect(isEventFinished(event, threeHoursLater)).toBe(false);
    expect(
      isEventFinished(event, Date.parse("2026-12-21T03:00:00Z")),
    ).toBe(true);
  });

  test("happening means started but not ended", () => {
    expect(isEventHappening({ event_date: start }, Date.parse(start) - 1)).toBe(
      false,
    );
    expect(isEventHappening({ event_date: start }, Date.parse(start) + 1)).toBe(
      true,
    );
    expect(isEventHappening({ event_date: start }, threeHoursLater)).toBe(false);
  });

  test("an unreadable start counts as finished", () => {
    expect(isEventFinished({ event_date: "nope" }, Date.now())).toBe(true);
  });
});
