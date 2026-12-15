import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { json } from "@/lib/admin-payload";
import { NotFoundError } from "@/lib/errors";
import { deleteSubscriber, listSubscribers } from "@/lib/queries";

export const runtime = "nodejs";

async function session() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return { token, ok: verifySession(token) };
}

export async function GET() {
  const { ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  return json({ subscribers: await listSubscribers() });
}

export async function POST(req: Request) {
  const { token, ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return json({ error: "Forbidden" }, 403);
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(body.id ?? "");
  const action = String(body.action ?? "");

  try {
    if (action === "delete") await deleteSubscriber(id);
    else return json({ error: "Unknown action" }, 400);
  } catch (e) {
    if (e instanceof NotFoundError) return json({ error: "Not found" }, 404);
    throw e;
  }
  return json({ ok: true });
}
