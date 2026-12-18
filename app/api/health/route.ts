import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Railway healthcheck. Always 200 while the process can serve requests (the
 * public pages degrade gracefully without a database, so a DB blip must not
 * make Railway kill and restart a healthy instance), but the body says
 * whether the database answered, which is what an operator wants to know.
 */
export async function GET() {
  let db: "up" | "down" = "down";
  try {
    await query("SELECT 1");
    db = "up";
  } catch {
    db = "down";
  }

  return Response.json(
    { ok: true, db },
    { headers: { "cache-control": "no-store" } },
  );
}
