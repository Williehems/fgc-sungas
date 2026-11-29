// Groq vision auto-fill: given an uploaded event flyer/poster image, ask a
// Groq vision model for a title, alt-text description, and date if visible.
// Returns empty values (never throws) when GROQ_API_KEY is unset or the call
// fails, so the admin form always still works — this is a convenience
// autofill, not a required dependency.
export async function extractImageInfo(
  buf: Buffer,
): Promise<{ title: string; alt: string; date: string | null }> {
  const empty = { title: "", alt: "", date: null as string | null };
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || buf.length === 0) return empty;

  try {
    const base64 = buf.toString("base64");
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_VISION_MODEL || "llama-3.2-11b-vision-preview",
        temperature: 0,
        max_tokens: 300,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text:
                  "This is a church event flyer or poster. Extract a short event title, " +
                  "a one-sentence alt-text description of the image, and the event date if " +
                  "visible (ISO 8601 date or datetime). Respond with ONLY compact JSON: " +
                  '{"title": string, "alt": string, "date": string|null}. No other text.',
              },
              {
                type: "image_url",
                image_url: { url: `data:image/jpeg;base64,${base64}` },
              },
            ],
          },
        ],
      }),
    });

    if (!res.ok) {
      console.error(
        "[extractImageInfo] Groq request failed:",
        res.status,
        await res.text().catch(() => ""),
      );
      return empty;
    }

    const json = await res.json();
    const content: string = json?.choices?.[0]?.message?.content ?? "";
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) return empty;

    const parsed = JSON.parse(match[0]);
    return {
      title: typeof parsed.title === "string" ? parsed.title.slice(0, 200) : "",
      alt: typeof parsed.alt === "string" ? parsed.alt.slice(0, 300) : "",
      date:
        typeof parsed.date === "string" && parsed.date.trim()
          ? parsed.date
          : null,
    };
  } catch (err) {
    console.error("[extractImageInfo] failed:", err);
    return empty;
  }
}
