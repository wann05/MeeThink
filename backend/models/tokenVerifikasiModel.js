import pool from "../config/database.js";

export const createToken = async ({
  userId,
  tokenHash,
  expiresAt,
  purpose = "register",
  email = null,
}) => {
  const { rows } = await pool.query(
    `INSERT INTO token_verifikasi (user_id, token_hash, expires_at, purpose, email)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, expires_at, purpose, email`,
    [userId, tokenHash, expiresAt, purpose, email],
  );
  return rows[0];
};

export const findLatestActiveToken = async (userId, purpose = null) => {
  const query = purpose
    ? `SELECT id, user_id, token_hash, expires_at, used_at, purpose, email
       FROM token_verifikasi
       WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL
       ORDER BY id DESC
       LIMIT 1`
    : `SELECT id, user_id, token_hash, expires_at, used_at, purpose, email
       FROM token_verifikasi
       WHERE user_id = $1 AND used_at IS NULL
       ORDER BY id DESC
       LIMIT 1`;
  const params = purpose ? [userId, purpose] : [userId];
  const { rows } = await pool.query(query, params);
  return rows[0];
};

export const markTokenUsed = async (id) => {
  await pool.query(
    "UPDATE token_verifikasi SET used_at = now() WHERE id = $1",
    [id],
  );
};

export const deleteUnusedTokens = async (userId, purpose = null) => {
  if (purpose) {
    await pool.query(
      "DELETE FROM token_verifikasi WHERE user_id = $1 AND purpose = $2 AND used_at IS NULL",
      [userId, purpose],
    );
    return;
  }
  await pool.query(
    "DELETE FROM token_verifikasi WHERE user_id = $1 AND used_at IS NULL",
    [userId],
  );
};
