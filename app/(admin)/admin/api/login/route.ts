import { NextResponse } from "next/server";
import {
  AUTH_COOKIE,
  cookieOptions,
  createSession,
  clientIp,
  loginRateLimit,
  verifyPassword,
} from "@/lib/auth";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const { allowed, retryAt } = loginRateLimit(ip);
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(Math.ceil((retryAt - Date.now()) / 1000)) } },
    );
  }

  const body = await req.json().catch(() => ({}));
  const { password } = body as { password?: unknown };

  if (typeof password !== "string" || !verifyPassword(password)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(AUTH_COOKIE, createSession(), cookieOptions());
  return res;
}
