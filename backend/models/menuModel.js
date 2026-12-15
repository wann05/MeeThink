import pool from "../config/database.js";

const KOLOM_MENU = `
  SELECT id, name, category, price, photo_url, status
  FROM menu
  WHERE deleted_at IS NULL
`;

export const getAllMenu = async () => {
  const { rows } = await pool.query(`${KOLOM_MENU} ORDER BY id DESC`);
  return rows;
};

export const findMenuById = async (id, client = pool) => {
  const { rows } = await client.query(`${KOLOM_MENU} AND id = $1`, [id]);
  return rows[0];
};

export const createMenu = async (data, client = pool) => {
  const { rows } = await client.query(
    `INSERT INTO menu
       (name, category, price, photo_url, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [
      data.name,
      data.category,
      data.price,
      data.photoUrl,
      data.status,
    ],
  );
  return rows[0];
};

export const updateMenu = async (id, data, client = pool) => {
  const { rows } = await client.query(
    `UPDATE menu
     SET name = $1,
         category = $2,
         price = $3,
         photo_url = $4,
         status = $5
     WHERE id = $6 AND deleted_at IS NULL
     RETURNING id`,
    [
      data.name,
      data.category,
      data.price,
      data.photoUrl,
      data.status,
      id,
    ],
  );
  return rows[0];
};

export const countMenuAktifByFileIdFoto = async (fileId, excludeId) => {
  const { rows } = await pool.query(
    `SELECT count(*)::int AS total
     FROM menu
     WHERE deleted_at IS NULL AND id <> $2 AND photo_url LIKE '%' || $1 || '%'`,
    [fileId, excludeId],
  );
  return rows[0]?.total ?? 0;
};

export const softDeleteMenu = async (id, client = pool) => {
  const { rows } = await client.query(
    `UPDATE menu
     SET deleted_at = now()
     WHERE id = $1 AND deleted_at IS NULL
     RETURNING id`,
    [id],
  );
  return rows[0];
};
