// Groq translation helper. The admin forms have {en, yo, pcm} fields and the
// editors write English only, so this drafts the Yorùbá or Nigerian Pidgin
// version of the English text. The result is a draft: a native speaker reviews
// it before the row is saved.

export type TranslationTarget = "yo" | "pcm";

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "openai/gpt-oss-120b";

const LANGUAGE_NAME: Record<TranslationTarget, string> = {
  yo: "Yorùbá",
  pcm: "Nigerian Pidgin",
};

function buildSystemPrompt(target: TranslationTarget): string {
  return [
    `You are a professional translator for a Bible-believing church. Translate the user's English text into ${LANGUAGE_NAME[target]}.`,
    "Keep Bible references, hymn wording, personal names and numbers unchanged.",
    "Return ONLY the translation, with no notes, no explanations and no surrounding quotes.",
  ].join(" ");
}

/**
 * Translate English admin copy into `target`. Throws when `GROQ_API_KEY` is
 * missing, when Groq responds with a non-2xx status, or when the model returns
 * no text. The caller maps those failures to an HTTP response.
 */
export async function translateText(
  text: string,
  target: TranslationTarget,
): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not set. AI translation is not configured for this deployment.",
    );
  }

  const res = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.2,
      max_tokens: 2000,
      messages: [
        { role: "system", content: buildSystemPrompt(target) },
        { role: "user", content: text },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(
      "[translate] Groq request failed:",
      res.status,
      detail.slice(0, 300),
    );
    throw new Error(`Groq request failed with status ${res.status}`);
  }

  const json = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const translation = (json.choices?.[0]?.message?.content ?? "").trim();
  if (!translation) {
    throw new Error("Groq returned an empty translation.");
  }
  return translation;
}
