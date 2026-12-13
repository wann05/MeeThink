import pool from "../config/database.js";
import { unduhFileGoogleDrive } from "../utils/googleDrive.js";

// Hanya fileId yang benar-benar direferensikan database (menu, foto
// ruangan, pengguna) yang boleh disajikan lewat proxy; selain itu 404
// agar endpoint ini tidak berubah menjadi relay Drive terbuka.
export async function fileIdTerdaftarDiDatabase(fileId) {
  const { rows } = await pool.query(
    `SELECT
       EXISTS (
         SELECT 1 FROM menu
         WHERE photo_url LIKE '%' || $1 || '%' AND deleted_at IS NULL
       ) OR EXISTS (
         SELECT 1 FROM foto_ruangan
         WHERE google_drive_file_id = $1 OR photo_url LIKE '%' || $1 || '%'
       ) OR EXISTS (
         SELECT 1 FROM pengguna
         WHERE photo_url LIKE '%' || $1 || '%'
       ) AS ada`,
    [fileId],
  );
  return Boolean(rows[0]?.ada);
}

export async function ambilGambar(fileId) {
  if (!(await fileIdTerdaftarDiDatabase(fileId))) return null;
  return unduhFileGoogleDrive(fileId);
}
