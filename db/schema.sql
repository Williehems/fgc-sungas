-- Idempotent schema. Safe to re-run: run with `npm run migrate`.
-- pgcrypto provides gen_random_uuid() (Neon supports it).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Meeting minutes, ministry/annual reports, event summaries. Public archive.
-- Translatable fields are JSONB keyed by locale: {"en": "...", "yo": "...", "pcm": "..."}
CREATE TABLE IF NOT EXISTS records (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type        text NOT NULL CHECK (type IN ('minutes', 'report', 'other')),
  title       jsonb NOT NULL,
  body        jsonb NOT NULL,          -- markdown per locale
  date        date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Welcome messages (text and/or audio) and Thursday Bible Study recordings.
-- Both share one shape (a dated item with a title, an optional raw Dropbox link
-- and an optional body), so they live in one table keyed by category.
CREATE TABLE IF NOT EXISTS media (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category    text NOT NULL CHECK (category IN ('welcome_message', 'whatsapp_recording')),
  title       jsonb NOT NULL,
  media_url   text,                    -- direct raw Dropbox link; NULL for text-only welcome messages
  description jsonb,                   -- message body / summary per locale
  date        date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- Upcoming programs / calendar.
CREATE TABLE IF NOT EXISTS events (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       jsonb NOT NULL,
  description jsonb,
  event_date  timestamptz NOT NULL,
  location    text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS records_date_idx   ON records (date DESC);
CREATE INDEX IF NOT EXISTS media_cat_date_idx ON media (category, date DESC);
CREATE INDEX IF NOT EXISTS events_date_idx    ON events (event_date);

-- Soft-delete + audit trail (added idempotently so re-running migrate is safe).
ALTER TABLE records ADD COLUMN IF NOT EXISTS deleted_at  timestamptz;
ALTER TABLE records ADD COLUMN IF NOT EXISTS updated_at  timestamptz;
ALTER TABLE media    ADD COLUMN IF NOT EXISTS deleted_at  timestamptz;
ALTER TABLE media    ADD COLUMN IF NOT EXISTS updated_at  timestamptz;

-- Machine transcript of a recording, filled from the admin (Groq Whisper) and
-- shown on the public Welcome Messages / Bible Study pages.
ALTER TABLE media    ADD COLUMN IF NOT EXISTS transcript     jsonb;
ALTER TABLE media    ADD COLUMN IF NOT EXISTS transcribed_at timestamptz;
ALTER TABLE events   ADD COLUMN IF NOT EXISTS deleted_at  timestamptz;
ALTER TABLE events   ADD COLUMN IF NOT EXISTS updated_at  timestamptz;

CREATE INDEX IF NOT EXISTS records_trashed_idx ON records (deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS media_trashed_idx   ON media    (deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS events_trashed_idx  ON events   (deleted_at) WHERE deleted_at IS NOT NULL;

-- Audit trail for admin mutations (create / soft-delete / restore / permanent-delete).
CREATE TABLE IF NOT EXISTS admin_audit (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user"      text NOT NULL DEFAULT 'admin',
  action      text NOT NULL CHECK (action IN ('create','delete','restore','permanent_delete')),
  "table"     text NOT NULL CHECK ("table" IN ('records','media','events','pictures')),
  row_id      uuid NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- 'create' action added after initial ship: widen the CHECK on a table that
-- already exists (CREATE TABLE IF NOT EXISTS above is a no-op there).
ALTER TABLE admin_audit DROP CONSTRAINT IF EXISTS admin_audit_action_check;
ALTER TABLE admin_audit ADD CONSTRAINT admin_audit_action_check
  CHECK (action IN ('create','delete','restore','permanent_delete'));

-- Image attachment support for sermons and events
ALTER TABLE records ADD COLUMN IF NOT EXISTS image_url text;
ALTER TABLE events  ADD COLUMN IF NOT EXISTS image_url text;

-- Optional end time and lifecycle status for events. When ends_at is NULL the
-- public queries treat the event as running for three hours from event_date.
-- The CHECK is dropped and re-added so an older database picks up the values
-- on a normal `npm run migrate` re-run.
ALTER TABLE events ADD COLUMN IF NOT EXISTS ends_at     timestamptz;
ALTER TABLE events ADD COLUMN IF NOT EXISTS status      text NOT NULL DEFAULT 'scheduled';
ALTER TABLE events ADD COLUMN IF NOT EXISTS status_note text;

ALTER TABLE events DROP CONSTRAINT IF EXISTS events_status_check;
ALTER TABLE events ADD CONSTRAINT events_status_check
  CHECK (status IN ('scheduled','cancelled','postponed'));

-- Sermon video: a direct MP4 URL, e.g. an Internet Archive item file. NULL when
-- the record has no video. Public records render a native player for it.
ALTER TABLE records ADD COLUMN IF NOT EXISTS video_url text;

-- Pictures / Church Photography / Gallery assets
CREATE TABLE IF NOT EXISTS pictures (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename    text NOT NULL,
  url         text NOT NULL,
  title       text DEFAULT '',
  alt         text DEFAULT '',
  category    text NOT NULL DEFAULT 'gallery' CHECK (category IN ('gallery', 'event', 'sermon', 'hero', 'general')),
  size_bytes  bigint DEFAULT 0,
  mime_type   text DEFAULT 'image/jpeg',
  width       integer DEFAULT 0,
  height      integer DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  deleted_at  timestamptz
);

CREATE INDEX IF NOT EXISTS pictures_created_idx ON pictures (created_at DESC);
CREATE INDEX IF NOT EXISTS pictures_category_idx ON pictures (category);
CREATE INDEX IF NOT EXISTS pictures_trashed_idx ON pictures (deleted_at) WHERE deleted_at IS NOT NULL;


-- Admin-editable hymns and leader profiles. These were static TypeScript files
-- (lib/hymns.ts, lib/leadership.ts) until Williams asked for them in /admin.
CREATE TABLE IF NOT EXISTS hymns (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number     integer,
  title      jsonb NOT NULL,
  lyrics     jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS leaders (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  role       jsonb NOT NULL,
  bio        jsonb NOT NULL,
  photo      text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz,
  deleted_at timestamptz
);

CREATE INDEX IF NOT EXISTS hymns_number_idx  ON hymns (number);
CREATE INDEX IF NOT EXISTS hymns_trashed_idx ON hymns (deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS leaders_order_idx ON leaders (sort_order);
CREATE INDEX IF NOT EXISTS leaders_trashed_idx ON leaders (deleted_at) WHERE deleted_at IS NOT NULL;

-- The audit trail's table CHECK must accept the two new tables.
ALTER TABLE admin_audit DROP CONSTRAINT IF EXISTS admin_audit_table_check;
ALTER TABLE admin_audit ADD CONSTRAINT admin_audit_table_check
  CHECK ("table" IN ('records','media','events','pictures','hymns','leaders'));

-- Contact channels Williams can edit in /admin/settings. Empty values stay
-- hidden on the public site, so nothing is invented when a field is blank.
CREATE TABLE IF NOT EXISTS site_settings (
  key        text PRIMARY KEY,
  value      text NOT NULL DEFAULT '',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Messages sent from the public site: prayer requests, first-time visitor
-- cards and general enquiries. The public form only inserts; the inbox at
-- /admin/submissions reads, marks handled and deletes them.
CREATE TABLE IF NOT EXISTS submissions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind       text NOT NULL CHECK (kind IN ('prayer','visitor','contact')),
  name       text NOT NULL DEFAULT '',
  contact    text NOT NULL DEFAULT '',
  message    text NOT NULL,
  locale     text NOT NULL DEFAULT 'en',
  handled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS submissions_created_idx ON submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS submissions_open_idx ON submissions (created_at DESC) WHERE handled_at IS NULL;

-- Newsletter subscribers: one row per address (lower-cased, see
-- lib/newsletter.ts). The public footer only inserts; /admin/subscribers
-- lists them, removes one, or exports the list as CSV to send a mail from.
CREATE TABLE IF NOT EXISTS subscribers (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email      text NOT NULL UNIQUE,
  locale     text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);
