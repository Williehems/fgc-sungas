import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { deleteRecord, logAdminAction } from "@/lib/queries";
import { revalidateSiteContent } from "@/lib/cache";
import { redirectAfterPost } from "@/lib/http";

// Native `<form method="post">` cannot express DELETE; route the delete
// through a POST sub-handler and redirect back to the index (no JS, no
// method-override shim). Auth is enforced in-handler because route handlers
// do not inherit layout-level guards.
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
    await deleteRecord((await context.params).id);
    await logAdminAction({ table: "records", action: "delete", rowId: (await context.params).id });
  } catch (e) {
    console.error("Delete failed:", e);
    return new Response(
      JSON.stringify({ error: "Delete failed" }),
      { status: 500, headers: { "content-type": "application/json" } },
    );
  }
  revalidateSiteContent();
  return redirectAfterPost(req, `/admin/records?trashed=${(await context.params).id}`);
}
