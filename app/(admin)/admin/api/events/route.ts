import { cookies } from "next/headers";
import { z } from "zod";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { createEvent } from "@/lib/queries";
import { revalidateSiteContent } from "@/lib/cache";

export const runtime = "nodejs";

// Schema definitions
const Jsonb = z.object({
  en: z.string().min(1, "English is required"),
  yo: z.string().optional(),
  pcm: z.string().optional(),
});

const EventStatusEnum = z.enum(["scheduled", "cancelled", "postponed"]);

const NewEvent = z.object({
  title: Jsonb,
  description: Jsonb.nullable().optional(),
  /** ISO instant or `YYYY-MM-DDTHH:MM` that Postgres accepts as timestamptz. */
  eventDate: z.string().min(1, "Event date is required"),
  /** Optional end instant. Empty string means "no end time". */
  endsAt: z.string().nullish(),
  status: EventStatusEnum.optional(),
  statusNote: z.string().nullish(),
  location: z.string().nullish(),
  imageUrl: z.string().optional(),
});

/**
 * POST /admin/api/events
 * Creates an event from the admin JSON payload (the client form posts JSON).
 */
export async function POST(req: Request) {
  // Auth
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }

  // Validate
  const parsed = NewEvent.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Validation failed", issues: parsed.error.flatten() }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }

  // Create event
  const { title, description, eventDate, endsAt, status, statusNote, location, imageUrl } =
    parsed.data;
  try {
    const id = await createEvent({
      title,
      description: description ?? null,
      eventDate,
      endsAt: endsAt || null,
      status: status ?? "scheduled",
      statusNote: statusNote || null,
      location: location ?? null,
      imageUrl: imageUrl ?? null,
    });
    revalidateSiteContent();
    return new Response(JSON.stringify({ id }), {
      status: 201,
      headers: { "content-type": "application/json" },
    });
  } catch (e) {
    console.error("Create failed:", e);
    return new Response(
      JSON.stringify({ error: "Create failed" }),
      { status: 500, headers: { "content-type": "application/json" } },
    );
  }
}
