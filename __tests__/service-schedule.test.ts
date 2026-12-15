import { parseServices, ServicesSchema } from "../lib/service-schedule";
import type { PublicService } from "../lib/service-schedule";

const fallback: PublicService[] = [
  { serviceKey: "sunday", weekday: 0, time: "8:00 AM", endTime: "12:00 PM", online: false },
];

describe("parseServices", () => {
  test("uses the fallback when nothing was saved", () => {
    expect(parseServices(undefined, fallback)).toEqual(fallback);
    expect(parseServices("", fallback)).toEqual(fallback);
  });

  test("reads a valid saved schedule", () => {
    const saved = JSON.stringify([
      { serviceKey: "midweek", weekday: 2, time: "6:00 PM", endTime: "8:00 PM", online: false },
    ]);
    expect(parseServices(saved, fallback)).toEqual([
      { serviceKey: "midweek", weekday: 2, time: "6:00 PM", endTime: "8:00 PM", online: false },
    ]);
  });

  test("falls back on malformed JSON or an empty list", () => {
    expect(parseServices("{not json", fallback)).toEqual(fallback);
    expect(parseServices("[]", fallback)).toEqual(fallback);
    expect(parseServices(JSON.stringify([{ weekday: 9 }]), fallback)).toEqual(
      fallback,
    );
  });

  test("an empty end time reads back as undefined", () => {
    const saved = JSON.stringify([
      { serviceKey: "sunday", weekday: 0, time: "8:00 AM", endTime: "", online: true },
    ]);
    expect(parseServices(saved, fallback)[0].endTime).toBeUndefined();
  });
});

describe("ServicesSchema", () => {
  test("rejects a weekday outside 0-6 and an unknown service name", () => {
    expect(ServicesSchema.safeParse([{ serviceKey: "sunday", weekday: 7, time: "8:00 AM" }]).success).toBe(false);
    expect(ServicesSchema.safeParse([{ serviceKey: "friday", weekday: 5, time: "8:00 AM" }]).success).toBe(false);
  });
});
