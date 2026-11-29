const fs = require('fs');
const { Client } = require('pg');

const conn = process.env.DATABASE_URL || 'postgresql://neondb_owner:REDACTED_NEON_PASSWORD@ep-steep-butterfly-b5bxnm36-pooler.c-7.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require';
const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });

(async () => {
  try {
    await client.connect();
    const sql = fs.readFileSync('db/schema.sql', 'utf8');
    // Split on semicolons that terminate a statement (ignore empty parts)
    const statements = sql.split(/;(\s*\n|\s*$)/).filter(s => s && s.trim());
    for (const stmt of statements) {
      await client.query(stmt);
    }
    console.log('Schema applied');
  } catch (e) {
    console.error('Schema error:', e.message);
    process.exit(1);
  } finally {
    await client.end();
  }
})();
