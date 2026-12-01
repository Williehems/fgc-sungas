import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import sharp from "sharp";
import { AUTH_COOKIE, verifyCsrfToken, verifySession } from "@/lib/auth";
import { createPicture, logAdminAction, type PictureCategory } from "@/lib/queries";

export const runtime = "nodejs";

// Raster formats only. SVG is deliberately excluded: an SVG served from our own
// origin can carry <script>, and this app has no separate asset origin, so an
// "upload a picture" feature would double as stored XSS against the admin
// session. GIF stays for animated clips.
const IMAGE_MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

// Audio formats the church actually records on a phone (WhatsApp voice notes
// arrive as m4a or ogg; older clips are mp3/wav) plus PDF for printed records.
const AUDIO_MIME_EXT: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/wav": "wav",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
  "audio/aac": "aac",
};

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const MAX_PDF_BYTES = 20 * 1024 * 1024;
const MAX_AUDIO_BYTES = 25 * 1024 * 1024;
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
    buf.toString("ascii", 3, 4) === "8"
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

/** Audio type from magic bytes. Returns null when the bytes are not audio. */
function sniffAudioMime(buf: Buffer): string | null {
  if (buf.length >= 3 && buf.toString("ascii", 0, 3) === "ID3") {
    return "audio/mpeg";
  }
  if (buf.length >= 2 && buf[0] === 0xff && (buf[1]! & 0xe0) === 0xe0) {
    // MPEG frame sync: MP3 or AAC (ADTS). Treat as MP3; the browser sniffs it.
    return "audio/mpeg";
  }
  if (buf.length >= 12 && buf.toString("ascii", 4, 8) === "ftyp") {
    return "audio/mp4";
  }
  if (
    buf.length >= 12 &&
    buf.toString("ascii", 0, 4) === "RIFF" &&
    buf.toString("ascii", 8, 12) === "WAVE"
  ) {
    return "audio/wav";
  }
  if (buf.length >= 4 && buf.toString("ascii", 0, 4) === "OggS") {
    return "audio/ogg";
  }
  if (
    buf.length >= 4 &&
    buf[0] === 0x1a &&
    buf[1] === 0x45 &&
    buf[2] === 0xdf &&
    buf[3] === 0xa3
  ) {
    return "audio/webm";
  }
  return null;
}

/** PDFs always start with "%PDF-". */
function isPdf(buf: Buffer): boolean {
  return buf.length >= 5 && buf.toString("ascii", 0, 5) === "%PDF-";
}

function cleanBaseName(name: string, fallback: string): string {
  return (
    (name || fallback)
      .replace(/\.[^/.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 30) || fallback
  );
}

/**
 * Resolve the Blob credential to use for this request, or null when Vercel Blob
 * is not connected to the project.
 *
 * There are two shapes:
 *  - BLOB_READ_WRITE_TOKEN: the long-lived token set when a store is connected
 *    the classic way.
 *  - OIDC: the store id (BLOB_STORE_ID) plus a short-lived token. On Vercel the
 *    short-lived token is delivered per request in the `x-vercel-oidc-token`
 *    header and is NOT present in process.env inside a Function, so it has to
 *    be read from the incoming request. VERCEL_OIDC_TOKEN is only a fallback
 *    for local builds and `vercel env pull`.
 *
 * Checking process.env alone used to make a connected store look unconfigured,
 * because only BLOB_STORE_ID is visible there.
 */
type BlobCredential =
  | { kind: "read-write"; token: string }
  | { kind: "oidc"; storeId: string; oidcToken: string };

async function resolveBlobCredential(): Promise<BlobCredential | null> {
  const readWriteToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (readWriteToken) return { kind: "read-write", token: readWriteToken };

  const storeId = process.env.BLOB_STORE_ID?.trim();
  if (!storeId) return null;

  const oidcToken =
    (await headers()).get("x-vercel-oidc-token")?.trim() ||
    process.env.VERCEL_OIDC_TOKEN?.trim();
  if (!oidcToken) return null;

  return { kind: "oidc", storeId, oidcToken };
}

/**
 * Store bytes and return a public URL.
 *
 * Vercel Blob is used when a credential can be resolved (see above). In local
 * development without one the bytes go to public/uploads, which Next serves
 * directly and git ignores. A production build without a credential fails
 * loudly instead of trying to write to the read-only serverless filesystem.
 */
async function storeFile(
  filename: string,
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  const credential = await resolveBlobCredential();

  if (credential) {
    const { put } = await import("@vercel/blob");
    const shared = {
      access: "public" as const,
      contentType,
      addRandomSuffix: true,
    };
    const { url } =
      credential.kind === "read-write"
        ? await put(filename, buffer, { ...shared, token: credential.token })
        : await put(filename, buffer, {
            ...shared,
            storeId: credential.storeId,
            oidcToken: credential.oidcToken,
          });
    return url;
  }

  if (process.env.NODE_ENV === "development") {
    const uploadPath = join(process.cwd(), "public", "uploads", filename);
    await mkdir(dirname(uploadPath), { recursive: true });
    await writeFile(uploadPath, buffer);
    return `/uploads/${filename}`;
  }

  throw new Error(
    "File storage is not configured. Connect a Vercel Blob store to this project in the Vercel dashboard (Storage), then redeploy so BLOB_STORE_ID reaches the Function. Locally, set BLOB_READ_WRITE_TOKEN, or pull the OIDC values with `vercel env pull`.",
  );
}

export async function POST(req: Request) {
  const token = (await cookies()).get(AUTH_COOKIE)?.value;
  if (!verifySession(token)) return json({ error: "Unauthorized" }, 401);

  try {
    const formData = await req.formData();
    // CSRF first: this is the only endpoint that writes attacker-supplied bytes.
    if (!verifyCsrfToken(token, req.headers.get("x-csrf-token"))) {
      return json({ error: "Forbidden" }, 403);
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return json({ error: "No file provided" }, 400);
    }

    const kind = String(formData.get("kind") ?? "auto");
    const buffer = Buffer.from(await file.arrayBuffer());
    const base = cleanBaseName(file.name, "file");

    // Pictures: validate as an image, record dimensions, create a gallery row.
    const imageMime = sniffImageMime(buffer);
    if (kind !== "file" && imageMime) {
      if (file.size > MAX_IMAGE_BYTES) {
        return json({ error: "File size exceeds the 12MB limit." }, 400);
      }

      const declaredCategory = String(formData.get("category") ?? "gallery");
      if (!CATEGORIES.has(declaredCategory as PictureCategory)) {
        return json({ error: "Unknown picture category" }, 400);
      }
      const category = declaredCategory as PictureCategory;
      const title = String(formData.get("title") ?? "").slice(0, 200);
      const alt = String(formData.get("alt") ?? "").slice(0, 300);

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
        if (
          meta.format &&
          !["jpeg", "png", "webp", "gif"].includes(meta.format)
        ) {
          return json({ error: "Unsupported image format." }, 400);
        }
      } catch {
        return json({ error: "That file is not a valid image." }, 400);
      }

      const ext = IMAGE_MIME_EXT[imageMime]!;
      const filename = `${Date.now()}-${randomBytes(4).toString("hex")}-${base}.${ext}`;
      const publicUrl = await storeFile(filename, buffer, imageMime);
      const resolvedTitle = title || base.replace(/_/g, " ");

      const pictureId = await createPicture({
        filename,
        url: publicUrl,
        title: resolvedTitle,
        alt,
        category,
        sizeBytes: file.size,
        mimeType: imageMime,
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
    }

    // PDF: stored as-is, no gallery row. The returned URL is pasted into a
    // record or media field by the admin.
    if (kind !== "picture" && isPdf(buffer)) {
      if (file.size > MAX_PDF_BYTES) {
        return json({ error: "PDF size exceeds the 20MB limit." }, 400);
      }
      const filename = `${Date.now()}-${randomBytes(4).toString("hex")}-${base}.pdf`;
      const publicUrl = await storeFile(filename, buffer, "application/pdf");
      return json(
        {
          success: true,
          url: publicUrl,
          filename,
          mimeType: "application/pdf",
          sizeBytes: file.size,
        },
        201,
      );
    }

    // Audio: stored as-is, no gallery row. Used for Bible Study recordings and
    // welcome messages so the church is not forced through Dropbox.
    const audioMime = sniffAudioMime(buffer);
    if (kind !== "picture" && audioMime) {
      if (file.size > MAX_AUDIO_BYTES) {
        return json({ error: "Audio size exceeds the 25MB limit." }, 400);
      }
      const ext = AUDIO_MIME_EXT[audioMime]!;
      const filename = `${Date.now()}-${randomBytes(4).toString("hex")}-${base}.${ext}`;
      const publicUrl = await storeFile(filename, buffer, audioMime);
      return json(
        {
          success: true,
          url: publicUrl,
          filename,
          mimeType: audioMime,
          sizeBytes: file.size,
        },
        201,
      );
    }

    return json(
      {
        error:
          "Unsupported file. Upload a JPEG, PNG, WebP or GIF image, a PDF, or an audio file (MP3, M4A, WAV, OGG, WebM, AAC).",
      },
      400,
    );
  } catch (err) {
    // Log for us, generic message for the client. Driver and stack details stay
    // out of the response body.
    console.error("Upload failed:", err);
    return json({ error: "Upload failed. Please try again." }, 500);
  }
}
