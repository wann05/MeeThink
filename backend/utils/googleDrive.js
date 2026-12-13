import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import AppError from "./AppError.js";
import { konversiKeWebp } from "./konversiWebp.js";
const EKSTENSI_MIME = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

function ambilKonfigurasi() {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();
  const clientId = process.env.GOOGLE_DRIVE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_DRIVE_CLIENT_SECRET?.trim();
  const refreshToken = process.env.GOOGLE_DRIVE_REFRESH_TOKEN?.trim();

  if (!folderId) {
    throw new AppError(
      "Google Drive belum dikonfigurasi: GOOGLE_DRIVE_FOLDER_ID belum diatur",
      503,
      "DRIVE_NOT_CONFIGURED",
    );
  }

  if (clientId && clientSecret && refreshToken) {
    return {
      mode: "oauth2",
      folderId,
      clientId,
      clientSecret,
      refreshToken,
    };
  }

  throw new AppError(
    "Google Drive belum dikonfigurasi. Isi GOOGLE_DRIVE_CLIENT_ID, GOOGLE_DRIVE_CLIENT_SECRET, GOOGLE_DRIVE_REFRESH_TOKEN, dan GOOGLE_DRIVE_FOLDER_ID.",
    503,
    "DRIVE_NOT_CONFIGURED",
  );
}

async function ambilAccessToken(config) {
  try {
    const oauth2 = new OAuth2Client(config.clientId, config.clientSecret);
    oauth2.setCredentials({ refresh_token: config.refreshToken });
    const { token } = await oauth2.getAccessToken();

    if (!token) {
      throw new Error("Access token Google Drive kosong");
    }
    return token;
  } catch (err) {
    console.error("Google Drive auth gagal:", err.message);
    throw new AppError(
      "Gagal terautentikasi ke Google Drive. Periksa kredensial OAuth 2.0 Google Drive.",
      502,
      "DRIVE_AUTH_FAILED",
    );
  }
}

function buatNamaFile(originalName, mimetype) {
  const ekstensi =
    EKSTENSI_MIME[mimetype] ||
    (originalName && originalName.match(/\.[a-z0-9]+$/i)?.[0]) ||
    "";
  return `meethink-${Date.now()}-${crypto.randomUUID()}${ekstensi}`;
}

async function unggahFile({
  accessToken,
  folderId,
  buffer,
  mimetype,
  originalName,
}) {
  const boundary = `meethink_${crypto.randomUUID()}`;
  const metadata = JSON.stringify({
    name: buatNamaFile(originalName, mimetype),
    parents: [folderId],
  });

  const prelude = Buffer.from(
    `--${boundary}\r\n` +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      `${metadata}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: ${mimetype}\r\n\r\n`,
  );
  const penutup = Buffer.from(`\r\n--${boundary}--`);
  const body = Buffer.concat([prelude, buffer, penutup]);

  let response;
  try {
    response = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink,webContentLink",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": `multipart/related; boundary=${boundary}`,
        },
        body,
      },
    );
  } catch (err) {
    console.error("Google Drive upload jaringan gagal:", err.message);
    throw new AppError(
      "Gagal terhubung ke Google Drive",
      502,
      "DRIVE_UPLOAD_FAILED",
    );
  }

  if (!response.ok) {
    const teks = await response.text();
    console.error(
      "Google Drive upload gagal:",
      response.status,
      teks.slice(0, 500),
    );
    throw new AppError(
      "Gagal mengunggah foto ke Google Drive",
      502,
      "DRIVE_UPLOAD_FAILED",
    );
  }

  return response.json();
}

async function aturPublik(accessToken, fileId) {
  let response;
  try {
    response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/permissions?supportsAllDrives=true`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ role: "reader", type: "anyone" }),
      },
    );
  } catch (err) {
    console.error("Google Drive permission jaringan gagal:", err.message);
    await hapusFileBestEffort(accessToken, fileId);
    throw new AppError(
      "Foto terunggah tetapi gagal diatur agar publik",
      502,
      "DRIVE_PERMISSION_FAILED",
    );
  }

  if (!response.ok) {
    const teks = await response.text();
    console.error(
      "Google Drive permission gagal:",
      response.status,
      teks.slice(0, 500),
    );
    await hapusFileBestEffort(accessToken, fileId);
    throw new AppError(
      "Foto terunggah tetapi gagal diatur agar publik",
      502,
      "DRIVE_PERMISSION_FAILED",
    );
  }
}

async function hapusFileBestEffort(accessToken, fileId) {
  await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  ).catch(() => {});
}

export function ambilFileIdDriveDariUrl(url) {
  const teks = String(url ?? "").trim();
  if (!teks) return null;

  try {
    const parsed = new URL(teks);
    const dariQuery = parsed.searchParams.get("id");
    if (dariQuery) return dariQuery;

    const dariPath = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    return dariPath?.[1] ?? null;
  } catch {
    return (
      teks.match(/[?&]id=([^&]+)/)?.[1] ??
      teks.match(/\/file\/d\/([^/]+)\//)?.[1] ??
      null
    );
  }
}

function normalisasiDaftarFileId(fileIds) {
  return [
    ...new Set(
      (Array.isArray(fileIds) ? fileIds : [fileIds])
        .map((id) => String(id ?? "").trim())
        .filter(Boolean),
    ),
  ];
}

export async function hapusFileGoogleDriveDenganLaporan(fileIds) {
  const ids = normalisasiDaftarFileId(fileIds);
  const laporan = {
    deletedFileIds: [],
    notFoundFileIds: [],
    failedFileIds: [],
  };
  if (!ids.length) return laporan;

  let accessToken;
  try {
    const config = ambilKonfigurasi();
    accessToken = await ambilAccessToken(config);
  } catch (err) {
    console.error("Google Drive hapus dilewati:", err.message);
    laporan.failedFileIds = [...ids];
    return laporan;
  }

  const hasil = await Promise.all(
    ids.map(async (fileId) => {
      try {
        const response = await fetch(
          `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${accessToken}` },
          },
        );

        if (response.ok || response.status === 204) {
          return { fileId, status: "deleted" };
        }
        if (response.status === 404) {
          return { fileId, status: "notFound" };
        }

        const teks = await response.text().catch(() => "");
        console.error(
          "Google Drive hapus gagal:",
          response.status,
          teks.slice(0, 500),
        );
        return { fileId, status: "failed" };
      } catch (err) {
        console.error("Google Drive hapus jaringan gagal:", err.message);
        return { fileId, status: "failed" };
      }
    }),
  );

  for (const item of hasil) {
    if (item.status === "deleted") laporan.deletedFileIds.push(item.fileId);
    else if (item.status === "notFound") laporan.notFoundFileIds.push(item.fileId);
    else laporan.failedFileIds.push(item.fileId);
  }
  return laporan;
}

export async function hapusFileGoogleDrive(fileIds) {
  return hapusFileGoogleDriveDenganLaporan(fileIds);
}

/**
 * Unduh isi file dari Drive memakai kredensial OAuth backend.
 * Dipakai endpoint proxy gambar agar browser tidak bergantung pada
 * URL publik Drive (thumbnail/lh3) yang kerap kena 429/kedaluwarsa.
 */
export async function unduhFileGoogleDrive(fileId) {
  const config = ambilKonfigurasi();
  const accessToken = await ambilAccessToken(config);
  const headers = { Authorization: `Bearer ${accessToken}` };

  const metaRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true&fields=id,name,mimeType,md5Checksum,size,modifiedTime`,
    { headers },
  );
  if (metaRes.status === 404) return null;
  if (!metaRes.ok) {
    throw new AppError(
      "Gagal membaca metadata foto dari Google Drive",
      502,
      "DRIVE_DOWNLOAD_FAILED",
    );
  }
  const meta = await metaRes.json();

  const mediaRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    { headers },
  );
  if (mediaRes.status === 404) return null;
  if (!mediaRes.ok) {
    throw new AppError(
      "Gagal mengunduh foto dari Google Drive",
      502,
      "DRIVE_DOWNLOAD_FAILED",
    );
  }

  const buffer = Buffer.from(await mediaRes.arrayBuffer());
  return {
    buffer,
    mimeType: meta.mimeType || mediaRes.headers.get("content-type") || "image/webp",
    etag: meta.md5Checksum
      ? `"${meta.md5Checksum}"`
      : meta.modifiedTime
        ? `"${fileId}-${meta.modifiedTime}"`
        : null,
  };
}

/**
 * Kembalikan file dari sampah Drive (trashed=false). Dipakai untuk
 * memperbaiki file yang terlanjur masuk trash padahal masih direferensikan
 * database; file di trash akan dihapus permanen Google setelah 30 hari.
 */
export async function kembalikanFileDariSampah(fileIds) {
  const hasil = { dikembalikan: [], sudahNormal: [], gagal: [] };
  const ids = normalisasiDaftarFileId(fileIds);
  if (!ids.length) return hasil;

  const config = ambilKonfigurasi();
  const accessToken = await ambilAccessToken(config);

  for (const fileId of ids) {
    try {
      const cekRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true&fields=id,name,trashed`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      if (!cekRes.ok) throw new Error(`HTTP ${cekRes.status}`);
      const meta = await cekRes.json();

      if (!meta.trashed) {
        hasil.sudahNormal.push(fileId);
        continue;
      }

      const res = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ trashed: false }),
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      hasil.dikembalikan.push(fileId);
    } catch (err) {
      console.error("Gagal mengembalikan file dari sampah:", fileId, err.message);
      hasil.gagal.push(fileId);
    }
  }

  return hasil;
}

export async function uploadKeGoogleDrive(file) {
  if (!file?.buffer?.length) {
    throw new AppError("File foto kosong", 400, "VALIDATION_ERROR");
  }

  // Semua gambar yang disimpan dikonversi dulu ke WebP (format asli
  // apa pun) supaya lebih ringan dan cepat di-fetch.
  const { bufferWebp } = await konversiKeWebp(file.buffer);

  const config = ambilKonfigurasi();
  const accessToken = await ambilAccessToken(config);
  const hasil = await unggahFile({
    accessToken,
    folderId: config.folderId,
    buffer: bufferWebp,
    mimetype: "image/webp",
    originalName: file.originalname,
  });

  await aturPublik(accessToken, hasil.id);

  return {
    fileId: hasil.id,
    name: hasil.name,
    webViewLink: hasil.webViewLink,
    // URL lh3 jauh lebih konsisten di browser dibanding endpoint
    // drive.google.com/thumbnail yang berperilaku tak menentu.
    url: `https://lh3.googleusercontent.com/d/${hasil.id}=w1600`,
  };
}

/**
 * Unduh file yang sudah ada di Drive, konversi ke WebP, lalu upload ulang
 * sebagai file baru. Fungsi ini hanya membuat salinan WebP; penghapusan
 * file lama adalah tanggung jawab pemanggil setelah data berhasil disimpan.
 */
export async function unduhFileDriveSebagaiWebp(fileId) {
  const config = ambilKonfigurasi();
  const accessToken = await ambilAccessToken(config);

  let buffer;
  try {
    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    buffer = Buffer.from(await response.arrayBuffer());
  } catch (err) {
    console.error("Google Drive unduh gagal:", err.message);
    throw new AppError(
      "Gagal mengunduh foto lama dari Google Drive",
      502,
      "DRIVE_DOWNLOAD_FAILED",
    );
  }

  const { bufferWebp } = await konversiKeWebp(buffer);

  const hasil = await unggahFile({
    accessToken,
    folderId: config.folderId,
    buffer: bufferWebp,
    mimetype: "image/webp",
    originalName: "foto.webp",
  });

  await aturPublik(accessToken, hasil.id);

  return {
    fileId: hasil.id,
    name: hasil.name,
    webViewLink: hasil.webViewLink,
    url: `https://lh3.googleusercontent.com/d/${hasil.id}=w1600`,
  };
}
