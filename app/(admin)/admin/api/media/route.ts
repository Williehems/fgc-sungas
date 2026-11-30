import { cookies } from "next/headers";
import { z } from "zod";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { createMedia } from "@/lib/queries";
import { revalidateSiteContent } from "@/lib/cache";

// Route handlers bypass layouts, so auth is enforced here explicitly.
// `node:crypto` (used by lib/auth) requires the Node runtime.
export const runtime = "nodejs";

const Jsonb = z.object({
  en: z.string().min(1, "English is required"),
  yo: z.string().optional(),
  pcm: z.string().optional(),
});

const NewMedia = z.object({
  category: z.enum(["welcome_message", "whatsapp_recording"]),
  title: Jsonb,
  mediaUrl: z.string().nullable(),
  description: Jsonb.nullable().optional(),
  date: z.string().min(1, "Date is required"),
});

export async function POST(req: Request) {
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

  const parsed = NewMedia.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Validation failed", issues: parsed.error.flatten() }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }

  const { category, title, mediaUrl, description, date } = parsed.data;

  try {
    const id = await createMedia({
      category,
      title,
      mediaUrl,
      description: description ?? null,
      date,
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
