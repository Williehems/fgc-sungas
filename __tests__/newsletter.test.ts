import { normalizeEmail } from "../lib/newsletter";

describe("normalizeEmail", () => {
  test("trims and lower-cases a valid address", () => {
    expect(normalizeEmail("  Ada@Mail.COM ")).toBe("ada@mail.com");
  });

  test("accepts subdomains and plus tags", () => {
    expect(normalizeEmail("ada+news@church.org.ng")).toBe(
      "ada+news@church.org.ng",
    );
  });

  test("rejects malformed addresses", () => {
    for (const bad of [
      "",
      "ada",
      "ada@",
      "@mail.com",
      "ada@mail",
      "ada @mail.com",
      "ada@mail..com",
    ]) {
      expect(normalizeEmail(bad)).toBeNull();
    }
  });

  test("rejects non-text and over-long values", () => {
    expect(normalizeEmail(42)).toBeNull();
    expect(normalizeEmail(null)).toBeNull();
    expect(normalizeEmail(`a@${"b".repeat(260)}.com`)).toBeNull();
  });
});
