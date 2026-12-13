import pool from "../config/database.js";

const KOLOM_RUANGAN = `
  SELECT
    r.id,
    r.name,
    r.caption,
    r.description,
    r.capacity_max,
    r.price_per_hour,
    r.status,
    r.category_id,
    k.name AS category_name,
    r.jenis_id,
    j.jenis AS jenis_name,
    r.created_at,
    r.updated_at,
    COALESCE((
      SELECT json_agg(
        jsonb_build_object('id', f.id::text, 'name', f.name, 'icon', f.icon)
        ORDER BY f.id
      )
      FROM fasilitas_ruangan fr
      JOIN fasilitas f ON f.id = fr.facility_id
      WHERE fr.room_id = r.id
    ), '[]'::json) AS fasilitas,
    COALESCE((
      SELECT json_agg(
        jsonb_build_object('id', fr.id::text, 'url', fr.photo_url, 'position', fr.position)
        ORDER BY fr.position
      )
      FROM foto_ruangan fr
      WHERE fr.room_id = r.id
    ), '[]'::json) AS photos,
    COALESCE((
      SELECT json_agg(
        jsonb_build_object('id', ap.id::text, 'aturan', ap.aturan, 'jenis_id', ap.jenis_id::text)
        ORDER BY ap.id
      )
      FROM aturan_penggunaan ap
      WHERE ap.jenis_id = r.jenis_id
    ), '[]'::json) AS aturan_penggunaan
  FROM ruangan r
  JOIN kategori k ON k.id = r.category_id
  LEFT JOIN jenis j ON j.id = r.jenis_id
  WHERE r.deleted_at IS NULL
`;

export const getKategori = async () => {
  const { rows } = await pool.query(
    "SELECT id, name FROM kategori ORDER BY id ASC",
  );
  return rows;
};

export const getJenis = async () => {
  const { rows } = await pool.query(
    `SELECT id, jenis AS name
     FROM jenis
     WHERE jenis IS NOT NULL AND btrim(jenis) <> ''
     ORDER BY id ASC`,
  );
  return rows;
};

export const getFasilitas = async () => {
  const { rows } = await pool.query(
    "SELECT id, name, icon FROM fasilitas ORDER BY id ASC",
  );
  return rows;
};

export const getPengaturanByKeys = async (keys) => {
  const { rows } = await pool.query(
    "SELECT key, value FROM pengaturan WHERE key = ANY($1)",
    [keys],
  );
  return rows;
};

export const getOccupiedUnitCodes = async (ruanganId, startAt, endAt) => {
  const { rows } = await pool.query(
    `SELECT DISTINCT b.nomor_unit
     FROM booking b
     JOIN transaksi t ON t.booking_id = b.id
     WHERE b.ruangan_id = $1
       AND b.nomor_unit IS NOT NULL
       AND b.start_at < $3::timestamptz
       AND b.end_at > $2::timestamptz
       AND t.payment_status = 'berhasil'
     ORDER BY b.nomor_unit`,
    [ruanganId, startAt, endAt],
  );
  return rows.map((row) => row.nomor_unit);
};

export const getAllRuangan = async () => {
  const { rows } = await pool.query(
    `${KOLOM_RUANGAN} ORDER BY r.created_at DESC, r.id DESC`,
  );
  return rows;
};

export const findRuanganById = async (id, client = pool) => {
  const { rows } = await client.query(`${KOLOM_RUANGAN} AND r.id = $1`, [id]);
  return rows[0];
};

export const createRuangan = async (data, client = pool) => {
  const { rows } = await client.query(
    `INSERT INTO ruangan
       (category_id, name, caption, description, capacity_max, price_per_hour, status, jenis_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      data.categoryId,
      data.name,
      data.caption ?? null,
      data.description,
      data.capacityMax,
      data.pricePerHour,
      data.status,
      data.jenisId,
    ],
  );
  return rows[0];
};

export const updateRuangan = async (id, data, client = pool) => {
  const { rows } = await client.query(
    `UPDATE ruangan
     SET category_id = $1,
         name = $2,
         caption = $3,
         description = $4,
         capacity_max = $5,
         price_per_hour = $6,
         status = $7,
         jenis_id = $8,
         updated_at = now()
     WHERE id = $9 AND deleted_at IS NULL
     RETURNING id`,
    [
      data.categoryId,
      data.name,
      data.caption ?? null,
      data.description,
      data.capacityMax,
      data.pricePerHour,
      data.status,
      data.jenisId,
      id,
    ],
  );
  return rows[0];
};

export const updateStatusRuangan = async (id, status, client = pool) => {
  const { rows } = await client.query(
    `UPDATE ruangan
     SET status = $1, updated_at = now()
     WHERE id = $2 AND deleted_at IS NULL
     RETURNING id`,
    [status, id],
  );
  return rows[0];
};

export const softDeleteRuangan = async (id, client = pool) => {
  const { rows } = await client.query(
    `UPDATE ruangan
     SET deleted_at = now(), updated_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [id],
  );
  return rows[0];
};

export const getFotoRuanganByRoomId = async (roomId, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, room_id, photo_url, google_drive_file_id, position
     FROM foto_ruangan
     WHERE room_id = $1
     ORDER BY position ASC, id ASC`,
    [roomId],
  );
  return rows;
};

export const getFotoRuanganLain = async (excludeRoomId, client = pool) => {
  const { rows } = await client.query(
    `SELECT room_id, photo_url, google_drive_file_id
     FROM foto_ruangan
     WHERE room_id <> $1`,
    [excludeRoomId],
  );
  return rows;
};

export const deleteFotoRuangan = async (roomId, client = pool) => {
  await client.query("DELETE FROM foto_ruangan WHERE room_id = $1", [roomId]);
};

export const insertFotoRuangan = async (roomId, photos, client = pool) => {
  for (let index = 0; index < photos.length; index += 1) {
    const photo = photos[index];
    const url = typeof photo === "string" ? photo : photo?.url;
    const fileId =
      photo && typeof photo === "object"
        ? photo.fileId ?? photo.google_drive_file_id ?? null
        : null;

    await client.query(
      `INSERT INTO foto_ruangan (room_id, photo_url, google_drive_file_id, position)
       VALUES ($1, $2, $3, $4)`,
      [roomId, url, fileId, index + 1],
    );
  }
};

export const deleteFasilitasRuangan = async (roomId, client = pool) => {
  await client.query("DELETE FROM fasilitas_ruangan WHERE room_id = $1", [
    roomId,
  ]);
};

export const insertFasilitasRuangan = async (
  roomId,
  facilityIds,
  client = pool,
) => {
  if (!facilityIds.length) return;

  await client.query(
    `INSERT INTO fasilitas_ruangan (room_id, facility_id)
     SELECT $1, unnest($2::bigint[])
     ON CONFLICT (room_id, facility_id) DO NOTHING`,
    [roomId, facilityIds],
  );
};
