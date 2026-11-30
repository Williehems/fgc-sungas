import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { logAdminAction, purgeRecord } from "@/lib/queries";
import { revalidateSiteContent } from "@/lib/cache";
import { redirectAfterPost } from "@/lib/http";

// Hard-delete a row that is already in the trash (deleted_at NOT NULL).
export const runtime = "nodejs";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }
  const form = await req.formData().catch(() => null);
  const csrf = form?.get("csrf")?.toString();
  if (!verifyCsrfToken(token, csrf)) {
    return new Response(JSON.stringify({ error: "Forbidden" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }
  try {
    await purgeRecord((await context.params).id);
    await logAdminAction({ table: "records", action: "permanent_delete", rowId: (await context.params).id });
  } catch (e) {
    console.error("Purge failed:", e);
    return new Response(
      JSON.stringify({ error: "Purge failed" }),
      { status: 500, headers: { "content-type": "application/json" } },
    );
  }
  revalidateSiteContent();
  return redirectAfterPost(req, "/admin/records?purged=true");
}
