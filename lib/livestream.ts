/**
 * A livestream link is only usable if it is an absolute http(s) URL: it is
 * rendered as an external link from the hero, so a relative path or a typo
 * must be rejected rather than shipped. Kept free of database imports so it
 * stays unit-testable.
 */
export function normalizeStreamUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 300) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}
