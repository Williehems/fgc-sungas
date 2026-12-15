/**
 * Newsletter signup validation, kept free of database imports so it is unit
 * testable. The address is stored lower-cased and trimmed so
 * "Ada@Mail.com " and "ada@mail.com" are the same subscriber (the table has a
 * unique constraint on it).
 */
const EmailSchema =
  // Deliberately plain (no full RFC 5322): a deliverable-looking address with
  // one @, a dot in the domain and no spaces. Anything stranger is rejected
  // rather than stored and bounced later.
  /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export const MAX_EMAIL_LENGTH = 254;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (!email || email.length > MAX_EMAIL_LENGTH) return null;
  if (!EmailSchema.test(email)) return null;
  return email;
}
