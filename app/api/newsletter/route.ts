import { z } from "zod";
import { clientIp } from "@/lib/auth";
import { createSubscriber } from "@/lib/queries";
import { normalizeEmail } from "@/lib/newsletter";

export const runtime = "nodejs";

// Anonymous write endpoint, guarded like /api/submissions: validation, a
// honeypot and a per-IP window (in-memory, one node).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function overLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return false;
}

const Schema = z.object({
  email: z.string().max(300),
  locale: z.enum(["en", "yo", "pcm"]).optional().default("en"),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(0).optional().default(""),
});

export async function POST(req: Request) {
  if (overLimit(clientIp(req))) {
    return Response.json(
      { error: "Too many requests. Try again later." },
      { status: 429 },
    );
  }

  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid signup." }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  if (!email) {
    return Response.json({ error: "Invalid email address." }, { status: 400 });
  }

  try {
    const added = await createSubscriber({ email, locale: parsed.data.locale });
    // Already subscribed is not an error for the visitor: 200, plus a flag so
    // the form can say so honestly.
    return Response.json({ ok: true, added }, { status: added ? 201 : 200 });
  } catch (err) {
    console.error("[newsletter] subscribe failed:", err);
    return Response.json(
      { error: "Could not save the signup." },
      { status: 500 },
    );
  }
}
