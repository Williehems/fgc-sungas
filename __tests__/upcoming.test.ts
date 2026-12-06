import { sortUpcoming } from "../lib/upcoming";

const now = Date.parse("2026-12-01T00:00:00Z");

const events = [
  { id: "past", event_date: "2026-11-30T15:00:00Z" },
  { id: "far", event_date: "2027-06-01T15:00:00Z" },
  { id: "near", event_date: "2026-12-20T15:00:00Z" },
  { id: "soon", event_date: "2026-12-05T15:00:00Z" },
  { id: "bad", event_date: "not-a-date" },
];

test("soonest upcoming events come first and past or invalid rows are dropped", () => {
  expect(sortUpcoming(events, now, 4).map((event) => event.id)).toEqual([
    "soon",
    "near",
    "far",
  ]);
});

test("the limit keeps the nearest events, not the farthest", () => {
  expect(sortUpcoming(events, now, 2).map((event) => event.id)).toEqual([
    "soon",
    "near",
  ]);
});

test("an empty list stays empty", () => {
  expect(sortUpcoming([], now, 4)).toEqual([]);
});
