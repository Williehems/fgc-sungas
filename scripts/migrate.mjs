// Idempotent migration runner. Reads db/schema.sql and applies it to
// DATABASE_URL. Run with `npm run migrate` (loads .env.local via --env-file).
// NOTE: this does NOT run on boot — Vercel is serverless. Run it manually
// before the first deploy and after any schema change.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import pg from "pg";

const { Client } = pg;
const __dirname = dirname(fileURLToPath(import.meta.url));

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Add it to .env.local");
  process.exit(1);
}

const sql = readFileSync(resolve(__dirname, "../db/schema.sql"), "utf8");
const client = new Client({
  connectionString: url,
  ssl: url.includes("neon.tech") ? { rejectUnauthorized: false } : false,
});

try {
  await client.connect();
  await client.query(sql);
  console.log("migrate: OK");
} catch (err) {
  console.error("migrate: FAILED");
  console.error(err);
  process.exitCode = 1;
} finally {
  await client.end();
}
