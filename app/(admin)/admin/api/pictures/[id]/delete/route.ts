import { cookies } from "next/headers";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { deletePicture, logAdminAction } from "@/lib/queries";
import { revalidateSiteContent } from "@/lib/cache";
import { redirectAfterPost } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const token = cookies().get(AUTH_COOKIE)?.value;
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
    await deletePicture(params.id);
    await logAdminAction({ table: "pictures", action: "delete", rowId: params.id });
  } catch (e) {
    console.error("Delete failed:", e);
    return new Response(
      JSON.stringify({ error: "Delete failed" }),
      { status: 500, headers: { "content-type": "application/json" } },
    );
  }
  revalidateSiteContent();
  return redirectAfterPost(req, `/admin/pictures?trashed=${params.id}`);
}
