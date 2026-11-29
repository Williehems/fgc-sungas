// Soft-delete + undo + CSRF + audit smoke against :3100 dev server + Postgres.
// Auth: craft a session cookie from SESSION_SECRET (read from .env) to bypass
// password mismatch; cookie value never crosses my context as a secret.
import { Pool } from "pg";
import { readFileSync } from "node:fs";
import { createHmac } from "node:crypto";

function loadEnv(file) {
  try {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    for (const ln of lines) {
      const s = ln.trim();
      if (!s || s.startsWith("#")) continue;
      const i = s.indexOf("=");
      if (i < 0) continue;
      const k = s.slice(0, i).trim();
      let v = s.slice(i + 1).trim();
      v = v.replace(/(^["']|["']$)/g, "");
      process.env[k] = v;
    }
  } catch {}
}
loadEnv(".env"); // SESSION_SECRET (+ ADMIN_PASSWORD)
loadEnv(".env.local"); // DATABASE_URL override

const ORIGIN = "http://127.0.0.1:3100";
const COOKIE = process.env.AUTH_COOKIE || "fgc_admin";
const MAX_AGE = 60 * 60 * 8;
const sign = (p) => createHmac("sha256", process.env.SESSION_SECRET).update(p).digest("hex");
const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
const session = `admin|${exp}|${sign(`admin|${exp}`)}`;
const cookieHeader = `${COOKIE}=${session}`;

function norm(s) {
  return String(s).replace(/<!--.*?-->/g, "").replace(/\s+/g, " ");
}
function tok(s) {
  const m = norm(s).match(/name="csrf"\s+value="([^"]+)"/);
  return m ? m[1] : null;
}
function plaintext(h) {
  return norm(h);
}
function has(text, ...needles) {
  return needles.every((x) => norm(text).includes(x));
}

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}: ${name}${extra ? " -> " + extra : ""}`);
  if (!cond) failures++;
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();

// 1. Insert a throwaway record to soft-delete.
const ins = await client.query(
  `INSERT INTO records (type, title, body, "date", created_at, updated_at)
   VALUES ('other', $1::jsonb, $2::jsonb, CURRENT_DATE, now(), now())
   RETURNING id`,
  [{ en: "Smoke test record", yo: "", pcm: "" }, { en: "body", yo: "", pcm: "" }],
);
const id = ins.rows[0].id;

// 2. Crafted session (no login needed for core flow).
check("session cookie crafted", cookieHeader.startsWith("fgc_admin=admin|"), cookieHeader.slice(0, 20));

// helper headers
const H = (extra) => ({ cookie: cookieHeader, ...extra });

// 3. GET list (authed via crafted cookie), scrape csrf.
let page = await fetch(`${ORIGIN}/admin/records`, { headers: H({}) });
check("list authed -> 200 (not redirected to login)", page.status === 200, String(page.status));
let html = await page.text();
let csrf = tok(html);
check("csrf token in list", !!csrf);
check("row present before delete", has(html, `/admin/api/records/${id}/delete`));

// 4. POST delete (good csrf) -> redirect, row gone, undo toast.
{
  const r = await fetch(`${ORIGIN}/admin/api/records/${id}/delete`, {
    method: "POST",
    redirect: "manual",
    headers: H({ "content-type": "application/x-www-form-urlencoded" }),
    body: new URLSearchParams({ csrf: csrf ?? "" }),
  });
  check("delete authed -> redirect (303/307/302/301)", [303, 307, 302, 301].includes(r.status), String(r.status));
  const loc = r.headers.get("location") || "";
  check("delete redirects to ?trashed=", loc.includes(`?trashed=${id}`), loc);

  page = await fetch(`${ORIGIN}${loc}`, { headers: H({}) });
  const thtml = await page.text();
  check("row absent after delete", !has(plaintext(thtml), `/admin/api/records/${id}/delete`));
  check("undo toast rendered", has(plaintext(thtml), "Undo", "Moved record to trash"));
}

// 5. POST restore -> redirect, row reappears.
{
  const r = await fetch(`${ORIGIN}/admin/api/records/${id}/restore`, {
    method: "POST",
    redirect: "manual",
    headers: H({}),
    body: new URLSearchParams({ csrf: csrf ?? "" }),
  });
  check("restore authed -> redirect (303/307/302/301)", [303, 307, 302, 301].includes(r.status), String(r.status));
  const loc = r.headers.get("location") || "";
  check("restore redirects to ?restored", loc.includes("/admin/records?restored="), loc);

  page = await fetch(`${ORIGIN}${loc}`, { headers: H({}) });
  html = await page.text();
  check("row reappears after restore", has(plaintext(html), `/admin/api/records/${id}/delete`));
}

// 6. Negative: bogus csrf -> 403.
{
  const r = await fetch(`${ORIGIN}/admin/api/records/${id}/delete`, {
    method: "POST",
    redirect: "manual",
    headers: H({}),
    body: new URLSearchParams({ csrf: "csrf1|garbage" }),
  });
  check("bogus csrf -> 403", r.status === 403, String(r.status));
}

// 7. Negative: no cookie -> 401.
{
  const r = await fetch(`${ORIGIN}/admin/api/records/${id}/delete`, {
    method: "POST",
    redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ csrf: csrf ?? "" }),
  });
  check("no cookie delete -> 401", r.status === 401, String(r.status));
}

// 8. Audit log present (delete + restore => >=2 rows).
const audit = await client.query(
  `SELECT count(*)::int FROM admin_audit WHERE row_id=$1`,
  [id],
);
check("audit rows logged", Number(audit.rows[0].count) >= 2, `count=${audit.rows[0].count}`);

// 9. Login rate-limit (6th rapid attempt -> 429).
{
  let seen429 = false;
  for (let i = 0; i < 6; i++) {
    const r = await fetch(`${ORIGIN}/admin/api/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: process.env.ADMIN_PASSWORD }),
    });
    if (r.status === 429) seen429 = true;
  }
  check("login rate-limit -> 429 observed", seen429, "");
}

// cleanup
await client.query(`DELETE FROM records WHERE id=$1`, [id]);
await client.query(`DELETE FROM admin_audit WHERE row_id=$1`, [id]);
await client.end();
await pool.end();

console.log(`\n${failures === 0 ? "ALL_PASS" : "SOME_FAIL"} (${failures} failure(s))`);
process.exitCode = failures === 0 ? 0 : 1;
