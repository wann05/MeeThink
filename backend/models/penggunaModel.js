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
    `SELECT id, name, email, phone, photo_url, role, google_id, email_verified_at, created_at
     FROM pengguna
     WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return rows[0];
};

export const findPenggunaAuthById = async (id) => {
  const { rows } = await pool.query(
    `SELECT id, name, email, phone, photo_url, password_hash, role,
            google_id, email_verified_at, created_at
     FROM pengguna
     WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return rows[0];
};

export const updateProfil = async (id, { name, phone, photoUrl }) => {
  const { rows } = await pool.query(
    `UPDATE pengguna
     SET name = $2, phone = $3, photo_url = $4, updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id, name, email, phone, photo_url, role, email_verified_at, created_at`,
    [id, name, phone, photoUrl],
  );
  return rows[0];
};

export const updateEmailById = async (id, newEmail) => {
  const { rows } = await pool.query(
    `UPDATE pengguna
     SET email = $2, email_verified_at = now(), updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id, name, email, phone, photo_url, role, email_verified_at, created_at`,
    [id, newEmail],
  );
  return rows[0];
};

export const hapusAkunPengguna = async (userId, client = pool) => {
  await client.query(
    "UPDATE booking SET checked_in_by = NULL WHERE checked_in_by = $1",
    [userId],
  );
  await client.query(
    "UPDATE transaksi SET confirmed_by = NULL WHERE confirmed_by = $1",
    [userId],
  );
  await client.query(
    `DELETE FROM item_pesanan_meefood
     WHERE order_id IN (SELECT id FROM pesanan_meefood WHERE created_by = $1 OR booking_id IN (SELECT id FROM booking WHERE user_id = $1))`,
    [userId],
  );
  await client.query(
    `DELETE FROM transaksi
     WHERE user_id = $1
        OR booking_id IN (SELECT id FROM booking WHERE user_id = $1)
        OR meefood_order_id IN (SELECT id FROM pesanan_meefood WHERE created_by = $1 OR booking_id IN (SELECT id FROM booking WHERE user_id = $1))`,
    [userId],
  );
  await client.query(
    "DELETE FROM pesanan_meefood WHERE created_by = $1 OR booking_id IN (SELECT id FROM booking WHERE user_id = $1)",
    [userId],
  );
  await client.query("DELETE FROM token_verifikasi WHERE user_id = $1", [userId]);
  await client.query("DELETE FROM booking WHERE user_id = $1", [userId]);
  await client.query("DELETE FROM pengguna WHERE id = $1", [userId]);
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
