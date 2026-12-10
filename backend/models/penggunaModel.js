import pool from "../config/database.js";

export const getAllPengguna = async () => {
  const { rows } = await pool.query(
    "SELECT id, name, email, role, created_at FROM pengguna WHERE deleted_at IS NULL",
  );
  return rows;
};

export const findPenggunaByEmail = async (email) => {
  const { rows } = await pool.query(
    `SELECT id, name, email, role, email_verified_at
     FROM pengguna
     WHERE email = $1 AND deleted_at IS NULL`,
    [email],
  );
  return rows[0];
};

export const findPenggunaForLogin = async (email) => {
  const { rows } = await pool.query(
    `SELECT id, name, email, password_hash, role, google_id, email_verified_at
     FROM pengguna
     WHERE email = $1 AND deleted_at IS NULL`,
    [email],
  );
  return rows[0];
};

export const findPenggunaById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, name, email, role, google_id, email_verified_at
     FROM pengguna
     WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return rows[0];
};

export const updatePassword = async (id, passwordHash) => {
  const { rows } = await pool.query(
    `UPDATE pengguna SET password_hash = $1, updated_at = now()
     WHERE id = $2 AND deleted_at IS NULL
     RETURNING id, name, email, role`,
    [passwordHash, id],
  );
  return rows[0];
};

export const setEmailVerified = async (id) => {
  await pool.query(
    `UPDATE pengguna SET email_verified_at = now(), updated_at = now()
     WHERE id = $1`,
    [id],
  );
};

export const findPenggunaByGoogleId = async (googleId) => {
  const { rows } = await pool.query(
    `SELECT id, name, email, role, google_id, email_verified_at
     FROM pengguna
     WHERE google_id = $1 AND deleted_at IS NULL`,
    [googleId],
  );
  return rows[0];
};

export const upsertPenggunaGoogle = async ({ name, email, googleId }) => {
  const olehGoogle = await findPenggunaByGoogleId(googleId);
  if (olehGoogle) return { user: olehGoogle, baru: false };

  const { rows: olehEmail } = await pool.query(
    `SELECT id FROM pengguna WHERE email = $1 AND deleted_at IS NULL`,
    [email],
  );

  if (olehEmail[0]) {
    const { rows } = await pool.query(
      `UPDATE pengguna
       SET google_id = $1,
           email_verified_at = COALESCE(email_verified_at, now()),
           updated_at = now()
       WHERE id = $2
       RETURNING id, name, email, role, google_id, email_verified_at`,
      [googleId, olehEmail[0].id],
    );
    return { user: rows[0], baru: false };
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO pengguna (name, email, google_id, role, email_verified_at)
       VALUES ($1, $2, $3, 'user', now())
       RETURNING id, name, email, role, google_id, email_verified_at`,
      [name, email, googleId],
    );
    return { user: rows[0], baru: true };
  } catch (err) {
    if (err.code === "23505") {
      const existing = await findPenggunaByGoogleId(googleId);
      if (existing) return { user: existing, baru: false };
    }
    throw err;
  }
};

export const createPengguna = async ({ name, email, passwordHash }) => {
  const { rows } = await pool.query(
    `INSERT INTO pengguna (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'user')
     RETURNING id, name, email, role`,
    [name, email, passwordHash],
  );
  return rows[0];
};

export const updatePengguna = async (id, { name, phone }) => {
  const { rows } = await pool.query(
    `UPDATE pengguna SET name = $1, phone = $2, updated_at = now()
     WHERE id = $3 AND deleted_at IS NULL
     RETURNING id, name, email, phone`,
    [name, phone, id],
  );
  return rows[0];
};

export const deletePengguna = async (id) => {
  await pool.query("UPDATE pengguna SET deleted_at = now() WHERE id = $1", [
    id,
  ]);
};
