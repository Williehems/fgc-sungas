import { Pool, type QueryResult, type QueryResultRow } from "pg";

// Singleton pool kept on globalThis so Next.js hot-reload and serverless
// function reuse don't open a new pool (and exhaust Neon connections) on
// every import. Port of maps-lead-hunter/server/db/index.js with a TS guard.
const globalForDb = globalThis as unknown as { _fgcPool?: Pool };

function pool(): Pool {
  if (!globalForDb._fgcPool) {
    const rawUrl = process.env.DATABASE_URL;
    if (!rawUrl) throw new Error("DATABASE_URL is not set");
    // pg doesn't support channel_binding — strip it to avoid silent fallback to localhost
    const url = rawUrl.replace(/[?&]channel_binding=[^&]*/g, (m) =>
      m.startsWith("?") ? "?" : "",
    ).replace(/\?$/, "");
    globalForDb._fgcPool = new Pool({
      connectionString: url,
      // Neon requires SSL; local Postgres typically doesn't.
      ssl: url.includes("neon.tech") ? { rejectUnauthorized: false } : false,
      max: 5,
    });
  }
  return globalForDb._fgcPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<QueryResult<T>> {
  return pool().query<T>(text, params as never);
}
