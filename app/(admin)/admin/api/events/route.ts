import { cookies } from "next/headers";
import { z } from "zod";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { createEvent } from "@/lib/queries";
import { extractImageInfo } from "@/lib/ai/extractImageInfo";
import { revalidateSiteContent } from "@/lib/cache";

export const runtime = "nodejs";

// Schema definitions
const Jsonb = z.object({
  en: z.string().min(1, "English is required"),
  yo: z.string().optional(),
  pcm: z.string().optional(),
});

const NewEvent = z.object({
  title: Jsonb,
  description: Jsonb.nullable().optional(),
  /** ISO instant or `YYYY-MM-DDTHH:MM` that Postgres accepts as timestamptz. */
  eventDate: z.string().min(1, "Event date is required"),
  location: z.string().nullish(),
  imageUrl: z.string().optional(),
});

/**
 * POST /api/events
 * Handles creation of an event. Supports JSON body or multipart/form-data
 * with an image that is processed by AI to autofill missing fields.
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

  // Parse request
  const contentType = req.headers.get("content-type") ?? "";
  let aiResult: { title: string; alt: string; date: string | null } = { title: "", alt: "", date: null };
  let payload: Partial<z.infer<typeof NewEvent>> = {};

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const imageFile = formData.get("image") as File | null;

    // Guard: only run AI extraction if imageFile is a true browser File with arrayBuffer
    const isRealFile =
      imageFile &&
      typeof (imageFile as unknown as { arrayBuffer?: unknown }).arrayBuffer === "function" &&
      Object.prototype.toString.call(imageFile) === "[object File]";

    if (isRealFile) {
      try {
        const buf = Buffer.from(await (imageFile as File).arrayBuffer());
        aiResult = await extractImageInfo(buf);
      } catch (e) {
        console.error("[events] AI extraction failed:", e);
      }
    } else {
      console.log("[events] Skipping AI extraction – no valid File");
    }

    // Build locale-shaped title / description.
    // Admin form posts title_en / title_yo / title_pcm (falls back to "title" for English-only).
    const titleEn = (formData.get("title_en") ?? formData.get("title") ?? "") as string;
    const titleYo = (formData.get("title_yo") ?? "") as string;
    const titlePcm = (formData.get("title_pcm") ?? "") as string;
    const descEn = (formData.get("description_en") ?? formData.get("description") ?? "") as string;
    const descYo = (formData.get("description_yo") ?? "") as string;
    const descPcm = (formData.get("description_pcm") ?? "") as string;

    payload = {
      title: {
        en: titleEn,
        ...(titleYo ? { yo: titleYo } : {}),
        ...(titlePcm ? { pcm: titlePcm } : {}),
      },
      description: descEn
        ? {
            en: descEn,
            ...(descYo ? { yo: descYo } : {}),
            ...(descPcm ? { pcm: descPcm } : {}),
          }
        : undefined,
      eventDate: (formData.get("eventDate") ?? "") as string,
      location: (formData.get("location") ?? "") as string,
      imageUrl: (formData.get("imageUrl") ?? "") as string,
    };
  } else {
    payload = await req.json().catch(() => null);
  }

  // Validate
  const parsed = NewEvent.safeParse(payload);
  if (!parsed.success) {
    return new Response(
      JSON.stringify({ error: "Validation failed", issues: parsed.error.flatten() }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }

  // Merge AI results
  const { title, description, eventDate, location, imageUrl } = parsed.data;
  const finalTitle = title.en && title.en.trim()
    ? title
    : { en: aiResult.title || "Untitled Event" };
  const finalDescription = description && description.en
    ? description
    : aiResult.alt
      ? { en: aiResult.alt }
      : undefined;
  const finalEventDate = eventDate && eventDate.trim()
    ? eventDate
    : aiResult.date
      ? new Date(aiResult.date).toISOString()
      : eventDate;

  // Create event
  try {
    const id = await createEvent({
      title: finalTitle,
      description: finalDescription ?? null,
      eventDate: finalEventDate,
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
