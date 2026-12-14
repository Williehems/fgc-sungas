import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { json, optionalInteger, sanitizeTranslatable } from "@/lib/admin-payload";
import { NotFoundError } from "@/lib/errors";
import {
  createHymn,
  deleteHymn,
  listHymns,
  listTrashedHymns,
  purgeHymn,
  restoreHymn,
  updateHymn,
} from "@/lib/queries";

export const runtime = "nodejs";

async function session() {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  return { token, ok: verifySession(token) };
}

export async function GET(req: Request) {
  const { ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  const trash = new URL(req.url).searchParams.get("trash") === "1";
  return json({ hymns: trash ? await listTrashedHymns() : await listHymns() });
}

export async function POST(req: Request) {
  const { token, ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return json({ error: "Forbidden" }, 403);
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = String(body.action ?? "create");

  if (action === "create") {
    const title = sanitizeTranslatable(body.title);
    const lyrics = sanitizeTranslatable(body.lyrics);
    if (!title || !lyrics) {
      return json({ error: "Title and lyrics are required in English." }, 400);
    }
    const id = await createHymn({
      number: optionalInteger(body.number),
      title,
      lyrics,
    });
    return json({ id }, 201);
  }

  const id = String(body.id ?? "");
  if (action === "delete") {
    await deleteHymn(id);
    return json({ ok: true });
  }
  if (action === "restore") {
    await restoreHymn(id);
    return json({ ok: true });
  }
  if (action === "purge") {
    await purgeHymn(id);
    return json({ ok: true });
  }
  return json({ error: "Unknown action" }, 400);
}

export async function PUT(req: Request) {
  const { token, ok } = await session();
  if (!ok) return json({ error: "Unauthorized" }, 401);
  if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
    return json({ error: "Forbidden" }, 403);
  }

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(body.id ?? "");
  if (!id) return json({ error: "Missing hymn id." }, 400);

  const title = sanitizeTranslatable(body.title);
  const lyrics = sanitizeTranslatable(body.lyrics);
  if (!title || !lyrics) {
    return json({ error: "Title and lyrics are required in English." }, 400);
  }

  try {
    await updateHymn({
      id,
      number: optionalInteger(body.number),
      title,
      lyrics,
    });
  } catch (e) {
    if (e instanceof NotFoundError) return json({ error: "Hymn not found." }, 404);
    throw e;
  }
  return json({ ok: true });
}
