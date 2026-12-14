import { cookies } from "next/headers";
import { z } from "zod";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { getMedia, updateMedia } from "@/lib/queries";
import { NotFoundError } from "@/lib/errors";
import { revalidateSiteContent } from "@/lib/cache";

export const runtime = "nodejs";

const Jsonb = z.object({
  en: z.string().min(1, "English is required"),
  yo: z.string().optional(),
  pcm: z.string().optional(),
});

const PatchMedia = z.object({
  category: z.enum(["welcome_message", "whatsapp_recording"]),
  title: Jsonb,
  mediaUrl: z.string().nullable(),
  description: Jsonb.nullable().optional(),
  date: z.string().min(1, "Date is required"),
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
  const media = await getMedia((await context.params).id);
  if (!media) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    });
  }
  return Response.json(media);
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
  const parsed = PatchMedia.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Validation failed", issues: parsed.error.flatten() }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }
  const { category, title, mediaUrl, description, date } = parsed.data;
  try {
    await updateMedia({
      id: (await context.params).id,
      category,
      title,
      mediaUrl,
      description: description ?? null,
      date,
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
