import "dotenv/config";
import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await pool.query(`
  ALTER TABLE token_verifikasi
  ADD COLUMN IF NOT EXISTS purpose varchar NOT NULL DEFAULT 'register',
  ADD COLUMN IF NOT EXISTS email varchar
`);
await pool.query(`
  CREATE INDEX IF NOT EXISTS token_verifikasi_user_purpose_idx
  ON token_verifikasi (user_id, purpose, id DESC)
`);

const columns = await pool.query(`
  SELECT column_name, data_type, is_nullable, column_default
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'token_verifikasi'
  ORDER BY ordinal_position
`);
console.log(JSON.stringify(columns.rows, null, 2));
await pool.end();
