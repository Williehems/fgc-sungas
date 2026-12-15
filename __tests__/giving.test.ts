import { GivingSchema } from "../lib/giving";

describe("GivingSchema", () => {
  test("keeps the three fields, trimmed", () => {
    expect(
      GivingSchema.parse({
        bankName: "  GTBank ",
        accountName: "FGC Sungas",
        accountNumber: " 0123456789 ",
      }),
    ).toEqual({
      bankName: "GTBank",
      accountName: "FGC Sungas",
      accountNumber: "0123456789",
    });
  });

  test("missing fields default to empty strings", () => {
    expect(GivingSchema.parse({ accountNumber: "0123456789" })).toEqual({
      bankName: "",
      accountName: "",
      accountNumber: "0123456789",
    });
  });

  test("rejects an over-long value and non-text", () => {
    expect(GivingSchema.safeParse({ bankName: "x".repeat(101) }).success).toBe(
      false,
    );
    expect(GivingSchema.safeParse({ accountNumber: 12345 }).success).toBe(false);
  });
});
