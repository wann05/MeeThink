/**
 * Migrasi gambar lama (menu, foto_ruangan, pengguna) ke Google Drive baru
 * yang dikonfigurasi di .env (GOOGLE_DRIVE_*).
 *
 * File lama milik akun Drive sebelumnya tidak bisa dibaca/dihapus token
 * baru (404), tetapi sejak awal di-set publik sehingga byte-nya bisa
 * diunduh lewat URL publik, dikonversi ke WebP, lalu di-upload ulang ke
 * folder Drive baru. Baris DB kemudian diarahkan ke file baru.
 *
 * File lama di Drive lama TIDAK dihapus oleh script ini: token baru tidak
 * memiliki akses untuk menghapusnya. Bila akun lama masih bisa diakses,
 * hapus manual dari sana setelah migrasi terverifikasi.
 *
 * Pemakaian (dari folder backend):
 *   node scripts/migrasiGambarDriveBaru.mjs --dry-run   # hanya laporan
 *   node scripts/migrasiGambarDriveBaru.mjs             # migrasi sungguhan
 */
import "dotenv/config";
import pool from "../config/database.js";
import {
  ambilFileIdDriveDariUrl,
  statusFileDrive,
  unduhFileDriveSebagaiWebp,
  hapusFileGoogleDriveDenganLaporan,
} from "../utils/googleDrive.js";

const dryRun = process.argv.includes("--dry-run");
const folderBaru = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();

function fileIdDariBaris(row) {
  return (
    row?.google_drive_file_id?.trim() ||
    ambilFileIdDriveDariUrl(row?.photo_url) ||
    null
  );
}

async function kumpulkanFileIdDariDb() {
  const queries = [
    `SELECT photo_url FROM menu WHERE deleted_at IS NULL AND photo_url IS NOT NULL AND photo_url <> ''`,
    `SELECT photo_url, google_drive_file_id FROM foto_ruangan WHERE photo_url IS NOT NULL AND photo_url <> ''`,
    `SELECT photo_url FROM pengguna WHERE photo_url IS NOT NULL AND photo_url <> ''`,
  ];

  const perId = new Map(); // fileId -> Set sumber
  const nonDrive = new Set();
  const sumber = ["menu", "foto_ruangan", "pengguna"];

  for (let i = 0; i < queries.length; i += 1) {
    const { rows } = await pool.query(queries[i]);
    for (const row of rows) {
      const fileId = fileIdDariBaris(row);
      if (!fileId) {
        if (row.photo_url) nonDrive.add(row.photo_url);
        continue;
      }
      if (!perId.has(fileId)) perId.set(fileId, new Set());
      perId.get(fileId).add(sumber[i]);
    }
  }
  return { perId, nonDrive };
}

async function perbaruiDb(fileIdLama, fileIdBaru, urlBaru) {
  const hasil = {};

  const menu = await pool.query(
    `UPDATE menu SET photo_url = $1
     WHERE deleted_at IS NULL AND photo_url LIKE '%' || $2 || '%'`,
    [urlBaru, fileIdLama],
  );
  hasil.menu = menu.rowCount;

  const foto = await pool.query(
    `UPDATE foto_ruangan
     SET photo_url = $1, google_drive_file_id = $3
     WHERE google_drive_file_id = $2 OR photo_url LIKE '%' || $2 || '%'`,
    [urlBaru, fileIdLama, fileIdBaru],
  );
  hasil.foto_ruangan = foto.rowCount;

  const pengguna = await pool.query(
    `UPDATE pengguna SET photo_url = $1 WHERE photo_url LIKE '%' || $2 || '%'`,
    [urlBaru, fileIdLama],
  );
  hasil.pengguna = pengguna.rowCount;

  return hasil;
}

async function main() {
  if (!folderBaru) {
    throw new Error("GOOGLE_DRIVE_FOLDER_ID belum diatur di .env");
  }

  const { perId, nonDrive } = await kumpulkanFileIdDariDb();
  const daftarId = [...perId.keys()];
  console.log(
    `${dryRun ? "[DRY-RUN] " : ""}Folder Drive baru: ${folderBaru}`,
  );
  console.log(
    `FileId unik di DB: ${daftarId.length} | URL non-Drive dilewati: ${nonDrive.size}`,
  );
  for (const url of nonDrive) console.log(`  non-drive dilewati: ${url.slice(0, 80)}`);

  const laporan = {
    sudahDiDriveBaru: [],
    dimigrasi: [],
    gagal: [],
  };

  let nomor = 0;
  for (const fileIdLama of daftarId) {
    nomor += 1;
    const sumber = [...perId.get(fileIdLama)].join(",");
    const status = await statusFileDrive(fileIdLama).catch(() => null);
    const sudahBaru = Boolean(
      status && status.ownedByMe && !status.trashed,
    );
    const label = `[${nomor}/${daftarId.length}] ${fileIdLama} (${sumber})`;

    if (sudahBaru) {
      console.log(`${label} -> sudah di Drive baru, dilewati.`);
      laporan.sudahDiDriveBaru.push(fileIdLama);
      continue;
    }

    if (dryRun) {
      console.log(`${label} -> BELUM di Drive baru (akan dimigrasi).`);
      continue;
    }

    let hasilUpload = null;
    try {
      hasilUpload = await unduhFileDriveSebagaiWebp(fileIdLama);

      const statusBaru = await statusFileDrive(hasilUpload.fileId);
      if (!statusBaru?.ownedByMe || statusBaru.trashed) {
        throw new Error(`File baru ${hasilUpload.fileId} tidak terverifikasi di Drive baru`);
      }
      if (
        Array.isArray(statusBaru.parents) &&
        statusBaru.parents.length &&
        !statusBaru.parents.includes(folderBaru)
      ) {
        throw new Error(
          `File baru ${hasilUpload.fileId} parents=${JSON.stringify(statusBaru.parents)} bukan folder .env ${folderBaru}`,
        );
      }

      const updated = await perbaruiDb(fileIdLama, hasilUpload.fileId, hasilUpload.url);
      const totalUpdated = updated.menu + updated.foto_ruangan + updated.pengguna;

      if (totalUpdated === 0) {
        await hapusFileGoogleDriveDenganLaporan([hasilUpload.fileId]);
        throw new Error("Tidak ada baris DB yang memperbarui; file baru dibersihkan.");
      }

      console.log(
        `${label} -> migrasi OK ke ${hasilUpload.fileId} (DB: menu=${updated.menu}, foto_ruangan=${updated.foto_ruangan}, pengguna=${updated.pengguna})`,
      );
      laporan.dimigrasi.push({
        dari: fileIdLama,
        ke: hasilUpload.fileId,
        sumber,
        updated,
      });
    } catch (err) {
      if (hasilUpload?.fileId) {
        await hapusFileGoogleDriveDenganLaporan([hasilUpload.fileId]).catch(() => {});
      }
      console.error(`${label} -> GAGAL: ${err.message}`);
      laporan.gagal.push({ fileId: fileIdLama, sumber, error: err.message });
    }
  }

  console.log("\n=== LAPORAN ===");
  console.log(JSON.stringify(laporan, null, 1));
  if (laporan.gagal.length) process.exitCode = 1;
}

main()
  .catch((err) => {
    console.error("Migrasi gagal:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end().catch(() => {});
  });
