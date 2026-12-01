import { cookies } from "next/headers";
import { z } from "zod";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { translateText } from "@/lib/ai/translate";

// Route handlers bypass layouts, so auth is enforced here explicitly.
// `node:crypto` (used by lib/auth) requires the Node runtime.
export const runtime = "nodejs";

const TranslateRequest = z.object({
  text: z.string().min(1, "Text is required").max(4000, "Text is too long"),
  target: z.enum(["yo", "pcm"]),
});

/**
 * POST /admin/api/ai/translate
 * Drafts the target-language version of the English text with Groq. Returns
 * the draft only; the admin form decides whether to keep it.
 */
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

  const parsed = TranslateRequest.safeParse(
    await req.json().catch(() => null),
  );
  if (!parsed.success) {
    return new Response(
      JSON.stringify({
        error: "Validation failed",
        issues: parsed.error.flatten(),
      }),
      { status: 400, headers: { "content-type": "application/json" } },
    );
  }

  if (!process.env.GROQ_API_KEY) {
    return new Response(
      JSON.stringify({ error: "AI translation is not configured." }),
      { status: 503, headers: { "content-type": "application/json" } },
    );
  }

  try {
    const translation = await translateText(parsed.data.text, parsed.data.target);
    return new Response(JSON.stringify({ translation }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  } catch (e) {
    console.error("AI translation failed:", e);
    return new Response(
      JSON.stringify({ error: "AI translation failed. Try again." }),
      { status: 502, headers: { "content-type": "application/json" } },
    );
  }
}
