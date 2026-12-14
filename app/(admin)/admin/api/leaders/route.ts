import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { json, optionalInteger, sanitizeTranslatable } from "@/lib/admin-payload";
import { NotFoundError } from "@/lib/errors";
import {
  createLeader,
  deleteLeader,
  listLeaders,
  listTrashedLeaders,
  purgeLeader,
  restoreLeader,
  updateLeader,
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
  return json({
    leaders: trash ? await listTrashedLeaders() : await listLeaders(),
  });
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
    const name = String(body.name ?? "").trim();
    const role = sanitizeTranslatable(body.role);
    const bio = sanitizeTranslatable(body.bio);
    if (!name || !role || !bio) {
      return json(
        { error: "Name, role and bio are required in English." },
        400,
      );
    }
    const id = await createLeader({
      name,
      role,
      bio,
      photo: String(body.photo ?? "").trim() || null,
      sortOrder: optionalInteger(body.sortOrder) ?? 0,
    });
    return json({ id }, 201);
  }

  const id = String(body.id ?? "");
  if (action === "delete") {
    await deleteLeader(id);
    return json({ ok: true });
  }
  if (action === "restore") {
    await restoreLeader(id);
    return json({ ok: true });
  }
  if (action === "purge") {
    await purgeLeader(id);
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
  if (!id) return json({ error: "Missing leader id." }, 400);

  const name = String(body.name ?? "").trim();
  const role = sanitizeTranslatable(body.role);
  const bio = sanitizeTranslatable(body.bio);
  if (!name || !role || !bio) {
    return json({ error: "Name, role and bio are required in English." }, 400);
  }

  try {
    await updateLeader({
      id,
      name,
      role,
      bio,
      photo: String(body.photo ?? "").trim() || null,
      sortOrder: optionalInteger(body.sortOrder) ?? 0,
    });
  } catch (e) {
    if (e instanceof NotFoundError) return json({ error: "Leader not found." }, 404);
    throw e;
  }
  return json({ ok: true });
}
