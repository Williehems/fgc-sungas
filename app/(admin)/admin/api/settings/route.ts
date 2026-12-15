import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { json } from "@/lib/admin-payload";
import { getSiteSettings, setSiteSettings } from "@/lib/queries";
import {
  ServicesSchema,
  SERVICES_SETTING_KEY,
} from "@/lib/service-schedule";
import { GivingSchema } from "@/lib/giving";
import { normalizeStreamUrl } from "@/lib/livestream";

export const runtime = "nodejs";

const ALLOWED = ["phone", "whatsapp", "email", "facebook", "youtube"] as const;

async function session() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return { token, ok: verifySession(token) };
}

export async function GET() {
  const { ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  return json({ settings: await getSiteSettings() });
}

export async function PUT(req: Request) {
  const { token, ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return json({ error: "Forbidden" }, 403);
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const entries: Record<string, string> = {};

  for (const key of ALLOWED) {
    const value = body[key];
    if (value === undefined) continue;
    if (typeof value !== "string") {
      return json({ error: `${key} must be text.` }, 400);
    }
    const trimmed = value.trim();
    if (trimmed.length > 300) {
      return json({ error: `${key} is too long.` }, 400);
    }
    entries[key] = trimmed;
  }

  // The weekly schedule is a JSON array; validate it before it can reach the
  // public pages (which also defend themselves in lib/service-schedule.ts).
  if (body.services !== undefined) {
    const parsed = ServicesSchema.safeParse(body.services);
    if (!parsed.success) {
      return json(
        { error: "Check the service names, days and times." },
        400,
      );
    }
    entries[SERVICES_SETTING_KEY] = JSON.stringify(parsed.data);
  }

  // Giving details are three flat keys; empty strings simply hide them on
  // /give (see lib/giving.ts).
  if (body.giving !== undefined) {
    const parsed = GivingSchema.safeParse(body.giving);
    if (!parsed.success) {
      return json({ error: "Check the bank details." }, 400);
    }
    for (const [key, value] of Object.entries(parsed.data)) {
      entries[key] = value;
    }
  }

  // The live stream link is rendered as an external link in the hero, so an
  // empty value clears it and anything else must be a real http(s) URL.
  if (body.livestream !== undefined) {
    const raw = typeof body.livestream === "string" ? body.livestream : "";
    const normalized = normalizeStreamUrl(raw);
    if (raw.trim() && !normalized) {
      return json(
        { error: "The live stream link must be a full http(s) URL." },
        400,
      );
    }
    entries.livestream = normalized ?? "";
  }

  await setSiteSettings(entries);
  // Settings appear in the footer and contact page, so refresh both trees.
  revalidatePath("/", "layout");

  return json({ ok: true, settings: await getSiteSettings() });
}
