import pool from "../config/database.js";

export const createToken = async ({ userId, tokenHash, expiresAt }) => {
  const { rows } = await pool.query(
    `INSERT INTO token_verifikasi (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)
     RETURNING id, user_id, expires_at`,
    [userId, tokenHash, expiresAt],
  );
  return rows[0];
};

export const findLatestActiveToken = async (userId) => {
  const { rows } = await pool.query(
    `SELECT id, user_id, token_hash, expires_at, used_at
     FROM token_verifikasi
     WHERE user_id = $1 AND used_at IS NULL
     ORDER BY id DESC
     LIMIT 1`,
    [userId],
  );
  return rows[0];
};

export const markTokenUsed = async (id) => {
  await pool.query(
    "UPDATE token_verifikasi SET used_at = now() WHERE id = $1",
    [id],
  );
};

export const deleteUnusedTokens = async (userId) => {
  await pool.query(
    "DELETE FROM token_verifikasi WHERE user_id = $1 AND used_at IS NULL",
    [userId],
  );
};
