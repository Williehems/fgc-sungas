import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { json } from "@/lib/admin-payload";
import { getMedia, setMediaTranscript } from "@/lib/queries";
import { transcribeAudio } from "@/lib/ai/transcribe";
import { toDirectLink } from "@/lib/dropbox";

export const runtime = "nodejs";
// Transcribing a long recording is a slow upstream call; give it room.
export const maxDuration = 60;

/**
 * POST /admin/api/media/[id]/transcribe
 * Downloads the recording and asks Groq Whisper for its transcript, then
 * saves the English text on the media row. The public pages show it as a
 * machine transcript, never as verified text.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) return json({ error: "Unauthorized" }, 401);
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return json({ error: "Forbidden" }, 403);
  }

  const { id } = await params;
  const media = await getMedia(id);
  if (!media) return json({ error: "Not found" }, 404);
  if (!media.media_url) {
    return json({ error: "This item has no recording to transcribe." }, 400);
  }

  try {
    const text = await transcribeAudio(toDirectLink(media.media_url));
    await setMediaTranscript(id, text);
    return json({ transcript: text });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Transcription failed.";
    console.error("[transcribe] failed:", message);
    // Configuration and file problems are for the admin to fix; anything
    // else is the upstream service failing and worth retrying later.
    const isActionable =
      /GROQ_API_KEY|25 MB|download|empty|could not be read/i.test(message);
    return json(
      { error: isActionable ? message : "Transcription failed. Try again." },
      isActionable ? 400 : 502,
    );
  }
}
