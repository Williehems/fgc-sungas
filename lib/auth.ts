/**
 * Zero-dependency admin auth.
 * Single shared admin (pre-shared ADMIN_PASSWORD) + HMAC-signed session cookie
 * keyed off SESSION_SECRET. No new deps (no next-auth/bcrypt).
 *
 * Design notes:
 *  - env is read LAZILY (inside functions) so importing this module never touches
 *    process.env at module-eval time (safe during `next build`).
 *  - password compare hashes both sides then timingSafeEqual on equal-length
 *    HMAC digests (avoids the length-leak pitfall of timingSafeEqual on raw input).
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_COOKIE = "fgc_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET is not set");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

/** Verify submitted password against ADMIN_PASSWORD (constant-time on digests). */
export function verifyPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  const a = createHmac("sha256", secret()).update(input).digest();
  const b = createHmac("sha256", secret()).update(expected).digest();
  return timingSafeEqual(a, b);
}

/** Issue a token: "admin|<epoch-exp>|<sig>" */
export function createSession(): string {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin|${exp}`;
  const sig = sign(payload);
  return `${payload}|${sig}`;
}

/** Validate a token: structure + user + expiry + signature (constant-time). */
export function verifySession(token: string | undefined): token is string {
  if (!token) return false;
  const parts = token.split("|");
  if (parts.length !== 3) return false;
  const [user, expStr, sig] = parts;
  if (user !== "admin") return false;
  const exp = Number.parseInt(expStr, 10);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = sign(`admin|${exp}`);
  // timingSafeEqual throws a RangeError when the buffers differ in length, so a
  // tampered cookie (e.g. "admin|9999999999|x") used to 500 every gated page
  // instead of just failing the check.
  if (!/^[0-9a-f]{64}$/i.test(sig)) return false;
  return timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"));
}

/** Cookie options; `secure` is resolved at request time (NODE_ENV) not module-eval. */
export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: MAX_AGE,
  };
}

export function clearCookieOptions() {
  return { ...cookieOptions(), maxAge: 0 };
}

/**
 * CSRF: double-submit cookie-less token.
 * The token is a deterministic, stateless HMAC over the *session value* (which
 * is itself an HMAC-signed cookie the attacker cannot read cross-origin under
 * SameSite=Strict). We issue it lazily on demand from the session cookie and
 * re-verify it on every state-changing POST. No secret is ever sent to the
 * client — only the derived token is rendered into a hidden <input>.
 */
const CSRF_PREFIX = "csrf1|";
export function issueCsrfToken(sessionValue: string): string {
  return (
    CSRF_PREFIX +
    createHmac("sha256", secret())
      .update("csrf|" + sessionValue)
      .digest("hex")
  );
}

export function verifyCsrfToken(
  sessionValue: string | undefined,
  token: string | null | undefined,
): boolean {
  if (!token || !sessionValue) return false;
  const expected = issueCsrfToken(sessionValue);
  if (token.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
}

/**
 * Per-IP login rate limiter (in-memory, per-process). Good enough for a single-
 * node dev/production admin; not distributed.
 *
 * Policy: at most 5 FAILED attempts per 15 minutes. A successful login clears
 * the counter for that address. Only failures count, so an admin who signs in
 * several times in one afternoon is never locked out by their own successes.
 */
export const LOGIN_RATE_LIMIT = { max: 5, windowMs: 15 * 60 * 1000 };
type LoginBucket = { count: number; reset: number; blocked: boolean };
const loginBuckets = new Map<string, LoginBucket>();
// Bound the map: an attacker rotating source addresses must not be able to grow
// this process-wide dictionary without limit.
const MAX_BUCKETS = 5000;

function pruneExpired(now: number) {
  if (loginBuckets.size < MAX_BUCKETS) return;
  loginBuckets.forEach((bucket, key) => {
    if (bucket.reset <= now) loginBuckets.delete(key);
  });
}

/** True when this address has used up its failed attempts in the window. */
export function loginBlocked(ip: string): {
  blocked: boolean;
  retryAt: number;
} {
  const now = Date.now();
  pruneExpired(now);
  const existing = loginBuckets.get(ip);
  if (!existing || existing.reset <= now) return { blocked: false, retryAt: 0 };
  if (existing.blocked || existing.count >= LOGIN_RATE_LIMIT.max) {
    return { blocked: true, retryAt: existing.reset };
  }
  return { blocked: false, retryAt: 0 };
}

/** Record one failed password attempt and report the resulting block state. */
export function recordLoginFailure(ip: string): {
  blocked: boolean;
  retryAt: number;
} {
  const now = Date.now();
  pruneExpired(now);
  const existing = loginBuckets.get(ip);
  if (!existing || existing.reset <= now) {
    loginBuckets.set(ip, {
      count: 1,
      reset: now + LOGIN_RATE_LIMIT.windowMs,
      blocked: false,
    });
    return { blocked: false, retryAt: 0 };
  }
  existing.count += 1;
  if (existing.count >= LOGIN_RATE_LIMIT.max) {
    existing.blocked = true;
    return { blocked: true, retryAt: existing.reset };
  }
  return { blocked: false, retryAt: 0 };
}

/** Clear the failure counter after a successful login. */
export function clearLoginFailures(ip: string): void {
  loginBuckets.delete(ip);
}

/**
 * Best-effort client IP for the rate limiter.
 *
 * `x-real-ip` is set by the hosting proxy and is the only header we treat as
 * authoritative. A raw `x-forwarded-for` is client-controllable, so we take its
 * *last* hop (the one the trusted proxy appended) rather than the first, which
 * used to let anyone bypass the login limit by rotating a header.
 */
export function clientIp(req: Request): string {
  const xri = req.headers.get("x-real-ip");
  if (xri) return xri.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const hops = xff.split(",").map((h) => h.trim()).filter(Boolean);
    if (hops.length) return hops[hops.length - 1]!;
  }
  return "127.0.0.1";
}
