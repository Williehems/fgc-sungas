import { cookies } from "next/headers";
import { AUTH_COOKIE, verifySession } from "@/lib/auth";
import { listPictures, type PictureCategory } from "@/lib/queries";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }

  const { searchParams } = new URL(req.url);
  const category = (searchParams.get("category") as PictureCategory) || undefined;

  const pictures = await listPictures(category);

  return new Response(JSON.stringify({ pictures }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}
