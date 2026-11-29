import { mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { join } from "node:path";
import { cookies } from "next/headers";
import sharp from "sharp";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { createPicture, logAdminAction, type PictureCategory } from "@/lib/queries";

export const runtime = "nodejs";

// Raster formats only. SVG is deliberately excluded: an SVG served from our own
// origin can carry <script>, and this app has no separate asset origin, so an
// "upload a picture" feature would double as stored XSS against the admin
// session. GIF stays for animated clips.
const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_SIZE_BYTES = 12 * 1024 * 1024;
// 40 MP is far beyond any phone camera we serve and keeps sharp honest.
const MAX_PIXELS = 40_000_000;
const MAX_EDGE = 8000;

// Must match the pictures.category CHECK constraint in db/schema.sql.
const CATEGORIES = new Set<PictureCategory>([
  "gallery",
  "event",
  "sermon",
  "hero",
  "general",
]);

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

/** File extension from the *sniffed* content, never from the client filename. */
function sniffImageMime(buf: Buffer): string | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    buf.length >= 6 &&
    buf.toString("ascii", 0, 3) === "GIF" &&
    (buf.toString("ascii", 3, 4) === "8")
  ) {
    return "image/gif";
  }
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(req: Request) {
  const token = cookies().get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) return json({ error: "Unauthorized" }, 401);

  try {
    const formData = await req.formData();
    // CSRF first: this is the only endpoint that writes attacker-supplied bytes.
    if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
      return json({ error: "Forbidden" }, 403);
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return json({ error: "No picture file provided" }, 400);
    }

    const declaredCategory = String(formData.get("category") ?? "gallery");
    if (!CATEGORIES.has(declaredCategory as PictureCategory)) {
      return json({ error: "Unknown picture category" }, 400);
    }
    const category = declaredCategory as PictureCategory;
    const title = String(formData.get("title") ?? "").slice(0, 200);
    const alt = String(formData.get("alt") ?? "").slice(0, 300);

    if (file.size > MAX_SIZE_BYTES) {
      return json({ error: "File size exceeds the 12MB limit." }, 400);
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Trust the bytes, not the browser-supplied `file.type`.
    const sniffed = sniffImageMime(buffer);
    if (!sniffed || !MIME_EXT[sniffed]) {
      return json(
        { error: "Unsupported file. Upload a JPEG, PNG, WebP or GIF image." },
        400,
      );
    }

    // sharp both proves the file really decodes as an image and gives us the
    // dimensions the gallery needs (they used to be stored as 0×0).
    let width = 0;
    let height = 0;
    try {
      const meta = await sharp(buffer).metadata();
      width = meta.width ?? 0;
      height = meta.height ?? 0;
      if (!width || !height) throw new Error("no dimensions");
      if (width * height > MAX_PIXELS || width > MAX_EDGE || height > MAX_EDGE) {
        return json({ error: "Image dimensions are too large." }, 400);
      }
      if (meta.format && !["jpeg", "png", "webp", "gif"].includes(meta.format)) {
        return json({ error: "Unsupported image format." }, 400);
      }
    } catch {
      return json({ error: "That file is not a valid image." }, 400);
    }

    const ext = MIME_EXT[sniffed];
    const cleanBase = (file.name || "picture")
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 30) || "picture";
    const filename = `${Date.now()}-${randomBytes(4).toString("hex")}-${cleanBase}.${ext}`;

    // Determine storage location: use object‑storage bucket if configured, otherwise fallback to local public folder.
    let publicUrl: string;
    if (process.env.UPLOAD_BUCKET) {
      // Object storage stub – in production you would upload to S3 or similar.
      // Here we simulate the upload with a placeholder async function.
      const bucket = process.env.UPLOAD_BUCKET;
      const objectKey = `uploads/${filename}`;
      // Stub: replace with real SDK call (e.g., AWS S3 putObject) in a real deployment.
      await fetch(`https://${bucket}.s3.amazonaws.com/${objectKey}`, {
        method: "PUT",
        headers: { "Content-Type": sniffed },
        body: buffer,
      });
      publicUrl = `https://${bucket}.s3.amazonaws.com/${filename}`;
    } else {
      // Development fallback – store under the public/uploads directory.
      const uploadsDir = join(process.cwd(), "public", "uploads");
      await mkdir(uploadsDir, { recursive: true });
      await writeFile(join(uploadsDir, filename), buffer);
      publicUrl = `/uploads/${filename}`;
    }
    const resolvedTitle = title || cleanBase.replace(/_/g, " ");

    const pictureId = await createPicture({
      filename,
      url: publicUrl,
      title: resolvedTitle,
      alt,
      category,
      sizeBytes: file.size,
      mimeType: sniffed,
      width,
      height,
    });

    await logAdminAction({
      table: "pictures",
      action: "create",
      rowId: pictureId,
    });

    return json(
      {
        success: true,
        id: pictureId,
        url: publicUrl,
        filename,
        title: resolvedTitle,
        category,
        sizeBytes: file.size,
        width,
        height,
      },
      201,
    );
  } catch (err) {
    // Log for us, generic message for the client — driver/stack details stay
    // out of the response body.
    console.error("Upload failed:", err);
    return json({ error: "Upload failed. Please try again." }, 500);
  }
}
