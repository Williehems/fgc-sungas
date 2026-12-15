import { normalizeStreamUrl } from "../lib/livestream";

describe("normalizeStreamUrl", () => {
  test("keeps an absolute https URL", () => {
    expect(normalizeStreamUrl(" https://youtube.com/live/abc ")).toBe(
      "https://youtube.com/live/abc",
    );
  });

  test("rejects empty, relative, other schemes and non-text", () => {
    expect(normalizeStreamUrl("")).toBeNull();
    expect(normalizeStreamUrl("   ")).toBeNull();
    expect(normalizeStreamUrl("/live")).toBeNull();
    expect(normalizeStreamUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeStreamUrl(42)).toBeNull();
  });

  test("rejects an over-long URL", () => {
    expect(normalizeStreamUrl(`https://example.com/${"a".repeat(300)}`)).toBeNull();
  });
});
