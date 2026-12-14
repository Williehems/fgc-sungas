import { cookies } from "next/headers";
import { z } from "zod";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { getEvent, updateEvent } from "@/lib/queries";
import { NotFoundError } from "@/lib/errors";
import { revalidateSiteContent } from "@/lib/cache";

export const runtime = "nodejs";

const Jsonb = z.object({
  en: z.string().min(1, "English is required"),
  yo: z.string().optional(),
  pcm: z.string().optional(),
});

const EventStatusEnum = z.enum(["scheduled", "cancelled", "postponed"]);

const PatchEvent = z.object({
  title: Jsonb,
  description: Jsonb.nullable().optional(),
  eventDate: z.string().min(1, "Event date is required"),
  endsAt: z.string().nullish(),
  status: EventStatusEnum.optional(),
  statusNote: z.string().nullish(),
  location: z.string().nullish(),
  imageUrl: z.string().optional(),
});

function unauthorized() {
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { "content-type": "application/json" },
  });
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifySession((await cookies()).get(AUTH_COOKIE)?.value)) return unauthorized();
  const event = await getEvent((await context.params).id);
  if (!event) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
  return Response.json(event);
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) return unauthorized();
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }
  const parsed = PatchEvent.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Validation failed", issues: parsed.error.flatten() }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }
  const { title, description, eventDate, endsAt, status, statusNote, location, imageUrl } =
    parsed.data;
  try {
    await updateEvent({
      id: (await context.params).id,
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
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (e) {
    if (e instanceof NotFoundError) {
      return new Response(JSON.stringify({ error: "Not found" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    }
    console.error("Update failed:", e);
    return new Response(
      JSON.stringify({ error: "Update failed" }),
      { status: 500, headers: { "content-type": "application/json" } },
    );
  }
}
