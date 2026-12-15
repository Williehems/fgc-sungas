// Groq Whisper helper. A recording is uploaded once (in /admin), but nobody
// wants to listen again to find one sentence: this turns the audio into a
// searchable, readable transcript. The result is saved as machine text and
// shown as such; a leader can still correct it by hand later.

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/audio/transcriptions";
const GROQ_MODEL = "whisper-large-v3";

/** Groq rejects a single request above this size. */
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

const AUDIO_EXT = /\.(mp3|mpga|m4a|wav|ogg|oga|webm|flac|mp4|mpeg)(?:\?|#|$)/i;

/**
 * Filename extension for the multipart upload. Whisper sniffs the content, but
 * Groq wants a filename with a known extension, so prefer the URL's own one
 * and fall back to the MIME type (then to .mp3).
 */
export function guessAudioExtension(
  url: string,
  contentType = "",
): string {
  const fromUrl = AUDIO_EXT.exec(url);
  if (fromUrl) return `.${fromUrl[1].toLowerCase()}`;

  const fromType = /^(?:audio|video)\/[\w.+-]+$/i.exec(contentType.split(";")[0].trim());
  if (fromType) {
    const type = fromType[0].toLowerCase();
    if (type.includes("mpeg") || type.includes("mp3")) return ".mp3";
    if (type.includes("mp4") || type.includes("m4a") || type.includes("aac")) return ".m4a";
    if (type.includes("wav")) return ".wav";
    if (type.includes("ogg")) return ".ogg";
    if (type.includes("webm")) return ".webm";
    if (type.includes("flac")) return ".flac";
  }
  return ".mp3";
}

/**
 * Download `audioUrl` and transcribe it with Groq Whisper. Throws with a
 * message the admin can act on (missing key, unreachable file, too large),
 * or a generic upstream failure.
 */
export async function transcribeAudio(audioUrl: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not set. Transcription is not configured for this deployment.",
    );
  }

  const download = await fetch(audioUrl);
  if (!download.ok) {
    throw new Error(
      `Could not download the recording (status ${download.status}). Check the media link.`,
    );
  }
  const audio = await download.blob();
  if (audio.size === 0) {
    throw new Error("The recording is empty or could not be read.");
  }
  if (audio.size > MAX_AUDIO_BYTES) {
    throw new Error(
      "The recording is over 25 MB, which is the most Groq accepts in one request. Split it into shorter parts.",
    );
  }

  const form = new FormData();
  form.append(
    "file",
    audio,
    `recording${guessAudioExtension(audioUrl, audio.type)}`,
  );
  form.append("model", GROQ_MODEL);
  form.append("response_format", "json");

  const res = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(
      "[transcribe] Groq request failed:",
      res.status,
      detail.slice(0, 300),
    );
    throw new Error(`Groq request failed with status ${res.status}`);
  }

  const json = (await res.json()) as { text?: string };
  const text = (json.text ?? "").trim();
  if (!text) throw new Error("Groq returned an empty transcript.");
  return text;
}
