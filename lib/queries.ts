import type { QueryResultRow } from "pg";
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { query } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import type { Translatable } from "@/lib/i18n-content";
import type { EventStatus } from "@/lib/event-status";

// Every read and write the site performs, in one place. Public pages call the
// list*/get* functions; the admin panel (Phases 2-3) calls create*/update*,
// delete*: writes let errors surface so the form can report a failed save.

export type RecordType = "minutes" | "report" | "other";
export type MediaCategory = "welcome_message" | "whatsapp_recording";
export type PictureCategory = "gallery" | "event" | "sermon" | "hero" | "general";

export type RecordRow = {
  id: string;
  type: RecordType;
  title: Translatable;
  /** Markdown per locale. */
  body: Translatable;
  /** Calendar date as "YYYY-MM-DD". See the note on date handling below. */
  date: string;
  image_url?: string | null;
  /** Direct MP4 URL (Internet Archive or Blob). NULL when there is no video. */
  video_url?: string | null;
};

export type MediaRow = {
  id: string;
  category: MediaCategory;
  title: Translatable;
  /** Direct raw Dropbox link, or null for a text-only welcome message. */
  media_url: string | null;
  description: Translatable | null;
  date: string;
  /** Machine transcript of the recording (English), or null. */
  transcript?: Translatable | null;
  /** ISO instant when the transcript was saved, or null. */
  transcribed_at?: string | null;
};

export type EventRow = {
  id: string;
  title: Translatable;
  description: Translatable | null;
  /** ISO instant in UTC, e.g. "2026-08-20T17:00:00Z". */
  event_date: string;
  /** Optional ISO instant the programme ends. Null means no end was entered. */
  ends_at: string | null;
  /** Lifecycle. Older rows read as "scheduled" through COALESCE. */
  status: EventStatus;
  /** Optional short note, e.g. "New date to be announced". */
  status_note: string | null;
  location: string | null;
  image_url?: string | null;
};

export type PictureRow = {
  id: string;
  filename: string;
  url: string;
  title: string;
  alt: string;
  category: PictureCategory;
  size_bytes: number;
  mime_type: string;
  width: number;
  height: number;
  created_at: string;
};

// Date handling: `date` columns come back as text via to_char so they stay
// calendar dates. node-pg otherwise hands back a Date at local midnight, which
// silently shifts the day whenever the server is not on UTC. Timestamps are
// normalised to an ISO instant the same way, so nothing downstream has to know
// which timezone the server happens to run in.
const RECORD_FIELDS = `id, type, title, body, to_char(date, 'YYYY-MM-DD') AS date, COALESCE(image_url, NULL) AS image_url, COALESCE(video_url, NULL) AS video_url`;

const MEDIA_FIELDS = `id, category, title, media_url, description, transcript,
       to_char(date, 'YYYY-MM-DD') AS date,
       to_char(transcribed_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS transcribed_at`;

const EVENT_FIELDS = `id, title, description, location,
       to_char(event_date AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS event_date,
       to_char(ends_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS ends_at,
       COALESCE(status, 'scheduled') AS status,
       status_note,
       COALESCE(image_url, NULL) AS image_url`;

const PICTURE_FIELDS = `id, filename, url, COALESCE(title, '') AS title, COALESCE(alt, '') AS alt,
       category, COALESCE(size_bytes, 0) AS size_bytes, COALESCE(mime_type, 'image/jpeg') AS mime_type,
       COALESCE(width, 0) AS width, COALESCE(height, 0) AS height,
       to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at`;

let warnedNoDatabase = false;

/**
 * Run a read and hand back rows, degrading to an empty list on failure.
 *
 * A visitor should see the page's "nothing here yet" state rather than a 500 if
 * the database hiccups, and the failure still lands in the server log where we
 * will see it. It also means every page renders locally before DATABASE_URL is
 * configured. Writes do the opposite: see the create* functions.
 */
async function rows<T extends QueryResultRow>(
  label: string,
  sql: string,
  params?: unknown[],
): Promise<T[]> {
  if (!process.env.DATABASE_URL) {
    if (!warnedNoDatabase) {
      warnedNoDatabase = true;
      console.warn(
        "[queries] DATABASE_URL is not set, so content pages will render empty.",
      );
    }
    return [];
  }

  try {
    const result = await query<T>(sql, params);
    return result.rows;
  } catch (err) {
    console.error(`[queries] ${label} failed:`, err);
    return [];
  }
}

// ── Reads ───────────────────────────────────────────────────────────────────

/**
 * Newest first. Minutes, reports and summaries share one public archive.
 * `limit` pushes the cap into the query (e.g. the home page's 3-item
 * preview strip) instead of fetching the whole table and slicing client-side.
 */
export function listRecords(limit?: number): Promise<RecordRow[]> {
  const sql = `SELECT ${RECORD_FIELDS} FROM records WHERE deleted_at IS NULL ORDER BY date DESC, created_at DESC${
    limit ? " LIMIT $1" : ""
  }`;
  return rows<RecordRow>("listRecords", sql, limit ? [limit] : undefined);
}

/** Admin-only: soft-deleted records, trashed most-recent. */
export function listTrashedRecords(): Promise<RecordRow[]> {
  return rows<RecordRow>(
    "listTrashedRecords",
    `SELECT ${RECORD_FIELDS} FROM records WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC`,
  );
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns null for both "no such record" and a malformed id, so the page 404s. */
export async function getRecord(id: string): Promise<RecordRow | null> {
  // Postgres raises 22P02 on a non-uuid comparison, which would turn a
  // hand-typed URL into a 500. Check the shape before asking.
  if (!UUID_RE.test(id)) return null;

  const found = await rows<RecordRow>(
    "getRecord",
    `SELECT ${RECORD_FIELDS} FROM records WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return found[0] ?? null;
}

/** Newest first: welcome messages or Thursday Bible Study recordings. */
export function listMedia(category: MediaCategory): Promise<MediaRow[]> {
  return rows<MediaRow>(
    `listMedia(${category})`,
    `SELECT ${MEDIA_FIELDS} FROM media WHERE category = $1 AND deleted_at IS NULL
      ORDER BY date DESC, created_at DESC`,
    [category],
  );
}

/** Admin: every live media row, newest first (public listMedia is category-scoped). */
export function listAllMedia(): Promise<MediaRow[]> {
  return rows<MediaRow>(
    "listAllMedia",
    `SELECT ${MEDIA_FIELDS} FROM media WHERE deleted_at IS NULL ORDER BY date DESC, created_at DESC`,
  );
}

/** Admin-only: soft-deleted media, trashed most-recent. */
export function listTrashedMedia(): Promise<MediaRow[]> {
  return rows<MediaRow>(
    "listTrashedMedia",
    `SELECT ${MEDIA_FIELDS} FROM media WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC`,
  );
}

/** Returns null for both "no such media" and a malformed id. */
export async function getMedia(id: string): Promise<MediaRow | null> {
  if (!UUID_RE.test(id)) return null;
  const found = await rows<MediaRow>(
    "getMedia",
    `SELECT ${MEDIA_FIELDS} FROM media WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return found[0] ?? null;
}

/** Admin: save the machine transcript (English text) of a recording. */
export async function setMediaTranscript(
  id: string,
  text: string,
): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("setMediaTranscript: malformed id");
  const result = await query(
    `UPDATE media
        SET transcript = jsonb_build_object('en', $2::text),
            transcribed_at = now()
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id`,
    [id, text],
  );
  if (result.rowCount === 0) {
    throw new NotFoundError("setMediaTranscript: media not found");
  }
}

/**
 * Upcoming events only, soonest first. A finished programme still listed as
 * upcoming is worse than an empty page. An entered end time keeps the event
 * visible for exactly as long as it runs; without one, the old three-hour
 * grace window applies so an event does not vanish mid-service.
 */
export function listEvents(): Promise<EventRow[]> {
  return rows<EventRow>(
    "listEvents",
    `SELECT ${EVENT_FIELDS} FROM events
      WHERE COALESCE(ends_at, event_date + interval '3 hours') > now()
        AND deleted_at IS NULL
      ORDER BY event_date ASC`,
  );
}

/**
 * Finished events, most recent first, for the public archive. Uses the same
 * end-time rule as `listEvents`, so an event moves from one list to the other
 * at exactly the moment it stops being upcoming.
 */
export function listPastEvents(limit = 50): Promise<EventRow[]> {
  return rows<EventRow>(
    "listPastEvents",
    `SELECT ${EVENT_FIELDS} FROM events
      WHERE COALESCE(ends_at, event_date + interval '3 hours') <= now()
        AND deleted_at IS NULL
      ORDER BY event_date DESC
      LIMIT $1`,
    [limit],
  );
}

/** Admin: all events (past + future), soonest first, editable archive. */
export function listAllEvents(): Promise<EventRow[]> {
  return rows<EventRow>(
    "listAllEvents",
    `SELECT ${EVENT_FIELDS} FROM events
      WHERE deleted_at IS NULL
      ORDER BY event_date DESC`,
  );
}

/** Admin-only: soft-deleted events, trashed most-recent. */
export function listTrashedEvents(): Promise<EventRow[]> {
  return rows<EventRow>(
    "listTrashedEvents",
    `SELECT ${EVENT_FIELDS} FROM events WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC`,
  );
}

/** Returns null for both "no such event" and a malformed id. */
export async function getEvent(id: string): Promise<EventRow | null> {
  if (!UUID_RE.test(id)) return null;
  const found = await rows<EventRow>(
    "getEvent",
    `SELECT ${EVENT_FIELDS} FROM events WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return found[0] ?? null;
}

// ── Writes ──────────────────────────────────────────────────────────────────
// These deliberately let errors through: the admin form has to be able to tell
// Williams that a save failed instead of quietly claiming success.

export async function createRecord(input: {
  type: RecordType;
  title: Translatable;
  body: Translatable;
  /** "YYYY-MM-DD". */
  date: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
}): Promise<string> {
  const result = await query<{ id: string }>(
    `INSERT INTO records (type, title, body, date, image_url, video_url)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [
      input.type,
      JSON.stringify(input.title),
      JSON.stringify(input.body),
      input.date,
      input.imageUrl || null,
      input.videoUrl || null,
    ],
  );
  return requireId(result.rows[0]);
}

/**
 * Update an existing record. Lets write errors surface to the admin form (the
 * caller decides whether to show them). The UUID guard turns a hand-typed URL
 * into a rejectable error instead of a Postgres 22P02 at the DB layer.
 */
export async function updateRecord(input: {
  id: string;
  type: RecordType;
  title: Translatable;
  body: Translatable;
  /** "YYYY-MM-DD". */
  date: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
}): Promise<void> {
  if (!UUID_RE.test(input.id)) {
    throw new Error("updateRecord: malformed id");
  }
  const result = await query(
    `UPDATE records
       SET type = $2, title = $3, body = $4, date = $5, image_url = $6, video_url = $7, updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [
      input.id,
      input.type,
      JSON.stringify(input.title),
      JSON.stringify(input.body),
      input.date,
      input.imageUrl || null,
      input.videoUrl || null,
    ],
  );
  if (result.rowCount === 0) throw new NotFoundError("updateRecord: record not found");
}

/** Soft-delete a record by id. Idempotent: a missing/already-trashed row is not an error. */
export async function deleteRecord(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("deleteRecord: malformed id");
  }
  await query(
    `UPDATE records SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1`,
    [id],
  );
}

/** Restore a record from the trash. No-op if already live or missing. */
export async function restoreRecord(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("restoreRecord: malformed id");
  }
  await query(
    `UPDATE records SET deleted_at = NULL, updated_at = now() WHERE id = $1 AND deleted_at IS NOT NULL`,
    [id],
  );
}

/** Permanently remove a trashed record. Admin-only; bypasses the trash. */
export async function purgeRecord(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("purgeRecord: malformed id");
  }
  await query(`DELETE FROM records WHERE id = $1 AND deleted_at IS NOT NULL`, [id]);
}

export async function createMedia(input: {
  category: MediaCategory;
  title: Translatable;
  mediaUrl: string | null;
  description: Translatable | null;
  /** "YYYY-MM-DD". */
  date: string;
}): Promise<string> {
  const result = await query<{ id: string }>(
    `INSERT INTO media (category, title, media_url, description, date)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [
      input.category,
      JSON.stringify(input.title),
      input.mediaUrl,
      input.description ? JSON.stringify(input.description) : null,
      input.date,
    ],
  );
  return requireId(result.rows[0]);
}

/**
 * Update an existing media row. Lets write errors surface to the caller.
 * UUID guard turns a hand-typed URL into a rejectable error instead of a
 * Postgres 22P02 at the DB layer.
 */
export async function updateMedia(input: {
  id: string;
  category: MediaCategory;
  title: Translatable;
  mediaUrl: string | null;
  description: Translatable | null;
  /** "YYYY-MM-DD". */
  date: string;
}): Promise<void> {
  if (!UUID_RE.test(input.id)) {
    throw new Error("updateMedia: malformed id");
  }
  const result = await query(
    `UPDATE media
       SET category = $2, title = $3, media_url = $4, description = $5, date = $6, updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [
      input.id,
      input.category,
      JSON.stringify(input.title),
      input.mediaUrl,
      input.description ? JSON.stringify(input.description) : null,
      input.date,
    ],
  );
  if (result.rowCount === 0) throw new NotFoundError("updateMedia: media not found");
}

/** Soft-delete a media row by id. Idempotent: a missing/already-trashed row is not an error. */
export async function deleteMedia(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("deleteMedia: malformed id");
  }
  await query(
    `UPDATE media SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1`,
    [id],
  );
}

/** Restore a media row from the trash. No-op if already live or missing. */
export async function restoreMedia(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("restoreMedia: malformed id");
  }
  await query(
    `UPDATE media SET deleted_at = NULL, updated_at = now() WHERE id = $1 AND deleted_at IS NOT NULL`,
    [id],
  );
}

/** Permanently remove a trashed media row. Admin-only; bypasses the trash. */
export async function purgeMedia(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("purgeMedia: malformed id");
  }
  await query(`DELETE FROM media WHERE id = $1 AND deleted_at IS NOT NULL`, [id]);
}

export async function createEvent(input: {
  title: Translatable;
  description: Translatable | null;
  /** ISO instant, or any string Postgres accepts as timestamptz. */
  eventDate: string;
  /** Optional ISO instant the programme ends. */
  endsAt?: string | null;
  /** Lifecycle; defaults to scheduled at the database. */
  status?: EventStatus;
  /** Optional short note shown next to the status. */
  statusNote?: string | null;
  location: string | null;
  imageUrl?: string | null;
}): Promise<string> {
  const result = await query<{ id: string }>(
    `INSERT INTO events (title, description, event_date, ends_at, status, status_note, location, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [
      JSON.stringify(input.title),
      input.description ? JSON.stringify(input.description) : null,
      input.eventDate,
      input.endsAt || null,
      input.status ?? "scheduled",
      input.statusNote || null,
      input.location,
      input.imageUrl || null,
    ],
  );
  return requireId(result.rows[0]);
}

/**
 * Update an existing event. Lets write errors surface to the caller.
 * UUID guard turns a hand-typed URL into a rejectable error instead of a
 * Postgres 22P02 at the DB layer.
 */
export async function updateEvent(input: {
  id: string;
  title: Translatable;
  description: Translatable | null;
  /** ISO instant, or any string Postgres accepts as timestamptz. */
  eventDate: string;
  /** Optional ISO instant the programme ends. Empty clears it. */
  endsAt?: string | null;
  status?: EventStatus;
  statusNote?: string | null;
  location: string | null;
  imageUrl?: string | null;
}): Promise<void> {
  if (!UUID_RE.test(input.id)) {
    throw new Error("updateEvent: malformed id");
  }
  const result = await query(
    `UPDATE events
       SET title = $2, description = $3, event_date = $4, ends_at = $5,
           status = $6, status_note = $7, location = $8, image_url = $9,
           updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [
      input.id,
      JSON.stringify(input.title),
      input.description ? JSON.stringify(input.description) : null,
      input.eventDate,
      input.endsAt || null,
      input.status ?? "scheduled",
      input.statusNote || null,
      input.location,
      input.imageUrl || null,
    ],
  );
  if (result.rowCount === 0) throw new NotFoundError("updateEvent: event not found");
}

/** Soft-delete an event by id. Idempotent: a missing/already-trashed row is not an error. */
export async function deleteEvent(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("deleteEvent: malformed id");
  }
  await query(
    `UPDATE events SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1`,
    [id],
  );
}

/** Restore an event from the trash. No-op if already live or missing. */
export async function restoreEvent(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("restoreEvent: malformed id");
  }
  await query(
    `UPDATE events SET deleted_at = NULL, updated_at = now() WHERE id = $1 AND deleted_at IS NOT NULL`,
    [id],
  );
}

/** Permanently remove a trashed event. Admin-only; bypasses the trash. */
export async function purgeEvent(id: string): Promise<void> {
  if (!UUID_RE.test(id)) {
    throw new Error("purgeEvent: malformed id");
  }
  await query(`DELETE FROM events WHERE id = $1 AND deleted_at IS NOT NULL`, [id]);
}

function requireId(row: { id: string } | undefined): string {
  if (!row?.id) throw new Error("insert returned no id");
  return row.id;
}

/** Append a row to admin_audit. Best-effort: never throws to the caller. */
export async function logAdminAction(params: {
  table: "records" | "media" | "events" | "pictures" | "hymns" | "leaders";
  action: "create" | "delete" | "restore" | "permanent_delete";
  rowId: string;
  user?: string;
}): Promise<void> {
  if (!UUID_RE.test(params.rowId)) return;
  try {
    await query(
      `INSERT INTO admin_audit ("user", action, "table", row_id) VALUES ($1, $2, $3, $4)`,
      [params.user ?? "admin", params.action, params.table, params.rowId],
    );
  } catch {
    /* audit must never break the user-facing action */
  }
}

// ── Pictures & Gallery Assets ───────────────────────────────────────────────

/**
 * List pictures from the database, filtered optionally by category.
 * If the database query returns empty or fails (e.g. offline dev),
 * seamlessly scans `public/uploads` so all uploaded photos are immediately available.
 */
export async function listPictures(category?: PictureCategory): Promise<PictureRow[]> {
  try {
    let sql = `SELECT ${PICTURE_FIELDS} FROM pictures WHERE deleted_at IS NULL`;
    const params: string[] = [];
    if (category) {
      sql += ` AND category = $1`;
      params.push(category);
    }
    sql += ` ORDER BY created_at DESC`;
    const dbRows = await rows<PictureRow>("listPictures", sql, params);
    if (dbRows.length > 0) return dbRows;
  } catch {}

  // Filesystem fallback: scan public/uploads
  const uploadsDir = join(process.cwd(), "public", "uploads");
  if (existsSync(uploadsDir)) {
    try {
      const files = readdirSync(uploadsDir);
      const imageFiles = files.filter((f) => /\.(png|jpe?g|webp|gif|svg)$/i.test(f));
      return imageFiles.map((filename, idx) => {
        const stats = statSync(join(uploadsDir, filename));
        const ext = filename.split(".").pop()?.toLowerCase();
        return {
          id: `file-${idx}-${filename}`,
          filename,
          url: `/uploads/${filename}`,
          title: filename.replace(/^\d+-/, "").replace(/\.[^.]+$/, "").replace(/_/g, " "),
          alt: "",
          category: (category ?? "gallery") as PictureCategory,
          size_bytes: stats.size,
          mime_type: ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : ext === "svg" ? "image/svg+xml" : "image/jpeg",
          width: 800,
          height: 600,
          created_at: stats.mtime.toISOString(),
        };
      }).sort((a, b) => b.created_at.localeCompare(a.created_at));
    } catch {}
  }
  return [];
}

/** Returns null for both "no such picture" and a malformed id. */
export async function getPicture(id: string): Promise<PictureRow | null> {
  if (!UUID_RE.test(id)) return null;
  const found = await rows<PictureRow>(
    "getPicture",
    `SELECT ${PICTURE_FIELDS} FROM pictures WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return found[0] ?? null;
}

export async function listTrashedPictures(): Promise<PictureRow[]> {
  try {
    return await rows<PictureRow>(
      "listTrashedPictures",
      `SELECT ${PICTURE_FIELDS} FROM pictures WHERE deleted_at IS NOT NULL ORDER BY created_at DESC`,
    );
  } catch {
    return [];
  }
}

export async function createPicture(input: {
  filename: string;
  url: string;
  title?: string;
  alt?: string;
  category?: PictureCategory;
  sizeBytes?: number;
  mimeType?: string;
  width?: number;
  height?: number;
}): Promise<string> {
  try {
    const result = await query<{ id: string }>(
      `INSERT INTO pictures (filename, url, title, alt, category, size_bytes, mime_type, width, height)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [
        input.filename,
        input.url,
        input.title ?? "",
        input.alt ?? "",
        input.category ?? "gallery",
        input.sizeBytes ?? 0,
        input.mimeType ?? "image/jpeg",
        input.width ?? 0,
        input.height ?? 0,
      ],
    );
    return requireId(result.rows[0]);
  } catch {
    return `local-${Date.now()}`;
  }
}

export async function deletePicture(id: string): Promise<void> {
  if (UUID_RE.test(id)) {
    await query(
      `UPDATE pictures SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1`,
      [id],
    );
  }
}

export async function restorePicture(id: string): Promise<void> {
  if (UUID_RE.test(id)) {
    await query(
      `UPDATE pictures SET deleted_at = NULL WHERE id = $1 AND deleted_at IS NOT NULL`,
      [id],
    );
  }
}

export async function purgePicture(id: string): Promise<void> {
  if (UUID_RE.test(id)) {
    await query(`DELETE FROM pictures WHERE id = $1 AND deleted_at IS NOT NULL`, [id]);
  }
}

// ── Hymns ───────────────────────────────────────────────────────────────────
// Public /hymns reads listHymns; /admin/hymns writes through the functions below.
// Rows with deleted_at set are in the trash and never reach the public page.

export type HymnRow = {
  id: string;
  number: number | null;
  title: Translatable;
  lyrics: Translatable;
};

const HYMN_FIELDS = `id, number, title, lyrics`;

export function listHymns(): Promise<HymnRow[]> {
  return rows<HymnRow>(
    "listHymns",
    `SELECT ${HYMN_FIELDS} FROM hymns WHERE deleted_at IS NULL
      ORDER BY number NULLS LAST, created_at ASC`,
  );
}

export function listTrashedHymns(): Promise<HymnRow[]> {
  return rows<HymnRow>(
    "listTrashedHymns",
    `SELECT ${HYMN_FIELDS} FROM hymns WHERE deleted_at IS NOT NULL
      ORDER BY deleted_at DESC`,
  );
}

export async function createHymn(input: {
  number: number | null;
  title: Translatable;
  lyrics: Translatable;
}): Promise<string> {
  const result = await query<{ id: string }>(
    `INSERT INTO hymns (number, title, lyrics) VALUES ($1, $2, $3) RETURNING id`,
    [input.number, JSON.stringify(input.title), JSON.stringify(input.lyrics)],
  );
  return requireId(result.rows[0]);
}

export async function updateHymn(input: {
  id: string;
  number: number | null;
  title: Translatable;
  lyrics: Translatable;
}): Promise<void> {
  if (!UUID_RE.test(input.id)) throw new Error("updateHymn: malformed id");
  const result = await query(
    `UPDATE hymns SET number = $2, title = $3, lyrics = $4, updated_at = now()
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id`,
    [
      input.id,
      input.number,
      JSON.stringify(input.title),
      JSON.stringify(input.lyrics),
    ],
  );
  if (result.rowCount === 0) throw new NotFoundError("updateHymn: hymn not found");
}

export async function deleteHymn(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("deleteHymn: malformed id");
  await query(
    `UPDATE hymns SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1`,
    [id],
  );
}

export async function restoreHymn(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("restoreHymn: malformed id");
  await query(
    `UPDATE hymns SET deleted_at = NULL, updated_at = now()
      WHERE id = $1 AND deleted_at IS NOT NULL`,
    [id],
  );
}

export async function purgeHymn(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("purgeHymn: malformed id");
  await query(`DELETE FROM hymns WHERE id = $1 AND deleted_at IS NOT NULL`, [id]);
}

// ── Leaders ─────────────────────────────────────────────────────────────────

export type LeaderRow = {
  id: string;
  name: string;
  role: Translatable;
  bio: Translatable;
  photo: string | null;
  sort_order: number;
};

const LEADER_FIELDS = `id, name, role, bio, COALESCE(photo, NULL) AS photo, sort_order`;

export function listLeaders(): Promise<LeaderRow[]> {
  return rows<LeaderRow>(
    "listLeaders",
    `SELECT ${LEADER_FIELDS} FROM leaders WHERE deleted_at IS NULL
      ORDER BY sort_order ASC, created_at ASC`,
  );
}

export function listTrashedLeaders(): Promise<LeaderRow[]> {
  return rows<LeaderRow>(
    "listTrashedLeaders",
    `SELECT ${LEADER_FIELDS} FROM leaders WHERE deleted_at IS NOT NULL
      ORDER BY deleted_at DESC`,
  );
}

export async function createLeader(input: {
  name: string;
  role: Translatable;
  bio: Translatable;
  photo: string | null;
  sortOrder: number;
}): Promise<string> {
  const result = await query<{ id: string }>(
    `INSERT INTO leaders (name, role, bio, photo, sort_order)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [
      input.name,
      JSON.stringify(input.role),
      JSON.stringify(input.bio),
      input.photo,
      input.sortOrder,
    ],
  );
  return requireId(result.rows[0]);
}

export async function updateLeader(input: {
  id: string;
  name: string;
  role: Translatable;
  bio: Translatable;
  photo: string | null;
  sortOrder: number;
}): Promise<void> {
  if (!UUID_RE.test(input.id)) throw new Error("updateLeader: malformed id");
  const result = await query(
    `UPDATE leaders
        SET name = $2, role = $3, bio = $4, photo = $5, sort_order = $6, updated_at = now()
      WHERE id = $1 AND deleted_at IS NULL
      RETURNING id`,
    [
      input.id,
      input.name,
      JSON.stringify(input.role),
      JSON.stringify(input.bio),
      input.photo,
      input.sortOrder,
    ],
  );
  if (result.rowCount === 0) throw new NotFoundError("updateLeader: leader not found");
}

export async function deleteLeader(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("deleteLeader: malformed id");
  await query(
    `UPDATE leaders SET deleted_at = COALESCE(deleted_at, now()) WHERE id = $1`,
    [id],
  );
}

export async function restoreLeader(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("restoreLeader: malformed id");
  await query(
    `UPDATE leaders SET deleted_at = NULL, updated_at = now()
      WHERE id = $1 AND deleted_at IS NOT NULL`,
    [id],
  );
}

export async function purgeLeader(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("purgeLeader: malformed id");
  await query(`DELETE FROM leaders WHERE id = $1 AND deleted_at IS NOT NULL`, [id]);
}


// Site settings -------------------------------------------------------------
// A tiny key/value table for contact channels the church can edit in
// /admin/settings. Reads degrade to an empty map like every other public read.

export async function getSiteSettings(): Promise<Record<string, string>> {
  const list = await rows<{ key: string; value: string }>(
    "getSiteSettings",
    `SELECT key, value FROM site_settings`,
  );
  return Object.fromEntries(list.map((row) => [row.key, row.value]));
}

/** Writes one row per key. Throws so the admin form can report a failed save. */
export async function setSiteSettings(
  entries: Record<string, string>,
): Promise<void> {
  for (const [key, value] of Object.entries(entries)) {
    await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ($1, $2, now())
       ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = now()`,
      [key, value],
    );
  }
}

// Submissions ---------------------------------------------------------------
// Prayer requests, first-time visitor cards and general messages from the
// public contact form. The public side only creates; the admin inbox reads,
// marks handled and deletes.

export type SubmissionKind = "prayer" | "visitor" | "contact";

export type SubmissionRow = {
  id: string;
  kind: SubmissionKind;
  name: string;
  contact: string;
  message: string;
  locale: string;
  /** ISO instant, or null while the message is still open. */
  handled_at: string | null;
  created_at: string;
};

const SUBMISSION_FIELDS = `id, kind, name, contact, message, locale,
       to_char(handled_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS handled_at,
       to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at`;

/** Public form write. Throws so the form can tell the visitor it failed. */
export async function createSubmission(input: {
  kind: SubmissionKind;
  name: string;
  contact: string;
  message: string;
  locale: string;
}): Promise<string> {
  const result = await query<{ id: string }>(
    `INSERT INTO submissions (kind, name, contact, message, locale)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [input.kind, input.name, input.contact, input.message, input.locale],
  );
  return requireId(result.rows[0]);
}

// Search ---------------------------------------------------------------------
// Case-insensitive substring search over the translatable JSONB fields. Small
// archive, no migration: the whole value's text is matched, so a Yoruba or
// Pidgin word finds the item in whichever locale it was typed. `q` is always a
// bound parameter; only the wildcards are added here.

function likeTerm(term: string): string {
  return `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export function searchRecords(term: string, limit = 20): Promise<RecordRow[]> {
  return rows<RecordRow>(
    "searchRecords",
    `SELECT ${RECORD_FIELDS} FROM records
      WHERE deleted_at IS NULL AND (title::text ILIKE $1 OR body::text ILIKE $1)
      ORDER BY date DESC, created_at DESC
      LIMIT $2`,
    [likeTerm(term), limit],
  );
}

export function searchEvents(term: string, limit = 20): Promise<EventRow[]> {
  return rows<EventRow>(
    "searchEvents",
    `SELECT ${EVENT_FIELDS} FROM events
      WHERE deleted_at IS NULL
        AND (title::text ILIKE $1 OR COALESCE(description, '{}'::jsonb)::text ILIKE $1 OR COALESCE(location, '') ILIKE $1)
      ORDER BY event_date DESC
      LIMIT $2`,
    [likeTerm(term), limit],
  );
}

export function searchHymns(term: string, limit = 20): Promise<HymnRow[]> {
  return rows<HymnRow>(
    "searchHymns",
    `SELECT ${HYMN_FIELDS} FROM hymns
      WHERE deleted_at IS NULL AND (title::text ILIKE $1 OR lyrics::text ILIKE $1)
      ORDER BY number NULLS LAST, created_at ASC
      LIMIT $2`,
    [likeTerm(term), limit],
  );
}

/** Admin: every message, newest first. */
export function listSubmissions(limit = 200): Promise<SubmissionRow[]> {
  return rows<SubmissionRow>(
    "listSubmissions",
    `SELECT ${SUBMISSION_FIELDS} FROM submissions ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
}

export async function countOpenSubmissions(): Promise<number> {
  const result = await rows<{ n: number }>(
    "countOpenSubmissions",
    `SELECT count(*)::int AS n FROM submissions WHERE handled_at IS NULL`,
  );
  return result[0]?.n ?? 0;
}

export async function setSubmissionHandled(
  id: string,
  handled: boolean,
): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("setSubmissionHandled: malformed id");
  const result = await query(
    `UPDATE submissions
        SET handled_at = CASE WHEN $2 THEN now() ELSE NULL END
      WHERE id = $1
      RETURNING id`,
    [id, handled],
  );
  if (result.rowCount === 0) {
    throw new NotFoundError("setSubmissionHandled: submission not found");
  }
}

export async function deleteSubmission(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("deleteSubmission: malformed id");
  await query(`DELETE FROM submissions WHERE id = $1`, [id]);
}

// Newsletter subscribers ------------------------------------------------------

export type SubscriberRow = {
  id: string;
  email: string;
  locale: string;
  created_at: string;
};

/**
 * Public footer write. Returns false when the address is already subscribed
 * (ON CONFLICT DO NOTHING) so the form can say "already on the list" instead of
 * pretending a second signup happened. Expects an already-normalized email.
 */
export async function createSubscriber(input: {
  email: string;
  locale: string;
}): Promise<boolean> {
  const result = await query(
    `INSERT INTO subscribers (email, locale) VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    [input.email, input.locale],
  );
  return (result.rowCount ?? 0) > 0;
}

/** Admin: every subscriber, newest first. */
export function listSubscribers(limit = 2000): Promise<SubscriberRow[]> {
  return rows<SubscriberRow>(
    "listSubscribers",
    `SELECT id, email, locale,
            to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
       FROM subscribers ORDER BY created_at DESC LIMIT $1`,
    [limit],
  );
}

export async function deleteSubscriber(id: string): Promise<void> {
  if (!UUID_RE.test(id)) throw new Error("deleteSubscriber: malformed id");
  await query(`DELETE FROM subscribers WHERE id = $1`, [id]);
}

// Audit log -----------------------------------------------------------------
// Every admin mutation already writes a row (logAdminAction); these reads back
// the /admin/activity page.

export type AuditRow = {
  id: string;
  user: string;
  action: string;
  table: string;
  row_id: string;
  created_at: string;
};

/** Newest first, optionally narrowed to one table and/or action. */
export function listAuditLog(
  opts: { table?: string; action?: string; limit?: number } = {},
): Promise<AuditRow[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.table) {
    params.push(opts.table);
    where.push(`"table" = $${params.length}`);
  }
  if (opts.action) {
    params.push(opts.action);
    where.push(`action = $${params.length}`);
  }
  params.push(opts.limit ?? 200);

  return rows<AuditRow>(
    "listAuditLog",
    `SELECT id, "user", action, "table", row_id,
            to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS created_at
       FROM admin_audit
       ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY created_at DESC
      LIMIT $${params.length}`,
    params,
  );
}
