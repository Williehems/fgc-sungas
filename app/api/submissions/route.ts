import { z } from "zod";
import { clientIp } from "@/lib/auth";
import { createSubmission } from "@/lib/queries";

export const runtime = "nodejs";

// Anonymous write endpoint, so it is guarded by validation, a honeypot and a
// per-IP window instead of a session. The limiter is in-memory (one node), the
// same trade-off the login limiter makes.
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
  // Bound the map: rotating addresses must not grow it without limit.
  if (hits.size > 5000) hits.clear();
  return false;
}

const Schema = z.object({
  kind: z.enum(["prayer", "visitor", "contact"]),
  name: z.string().trim().max(120).optional().default(""),
  contact: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(2).max(4000),
  locale: z.enum(["en", "yo", "pcm"]).optional().default("en"),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(0).optional().default(""),
});

export async function POST(req: Request) {
  if (overLimit(clientIp(req))) {
    return Response.json({ error: "Too many messages. Try again later." }, { status: 429 });
  }

  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Invalid message." }, { status: 400 });
  }

  const { kind, name, contact, message, locale } = parsed.data;
  try {
    await createSubmission({ kind, name, contact, message, locale });
  } catch (err) {
    console.error("[submissions] create failed:", err);
    return Response.json({ error: "Could not save the message." }, { status: 500 });
  }
  return Response.json({ ok: true }, { status: 201 });
}
