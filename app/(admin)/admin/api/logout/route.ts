import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  AUTH_COOKIE,
  clearCookieOptions,
  verifyCsrfToken,
  verifySession,
} from "@/lib/auth";

/**
 * True only when the client explicitly lists application/json in Accept.
 * Wildcards are ignored: a browser form post sends text/html,... and must get
 * the redirect, while fetch() with an explicit JSON Accept keeps the JSON API.
 */
function acceptsJson(req: Request): boolean {
  const accept = req.headers.get("accept");
  if (!accept) return false;
  return accept.split(",").some((entry) => {
    const [mediaType, ...params] = entry.trim().toLowerCase().split(";");
    if (mediaType !== "application/json") return false;
    const q = params
      .map((p) => p.trim())
      .find((p) => p.startsWith("q="))
      ?.slice(2);
    return q === undefined || Number.parseFloat(q) > 0;
  });
}

export async function POST(req: Request) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  const form = await req.formData().catch(() => null);
  if (!verifyCsrfToken(token, form?.get("csrf")?.toString())) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }
  if (acceptsJson(req)) {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE, "", clearCookieOptions());
    return res;
  }

  // Browser form post: redirect to the login page instead of rendering raw
  // JSON. Prefer the request Origin so the absolute target stays on the domain
  // that served the page (Vercel URL now, custom domain later).
  let base = req.url;
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      base = new URL(origin).origin;
    } catch {
      // Malformed Origin: fall back to the request URL.
    }
  }
  const res = NextResponse.redirect(new URL("/admin/login", base), 303);
  res.cookies.set(AUTH_COOKIE, "", clearCookieOptions());
  return res;
}
