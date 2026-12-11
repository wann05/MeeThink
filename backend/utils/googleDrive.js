import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import AppError from "./AppError.js";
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

export async function uploadKeGoogleDrive(file) {
  if (!file?.buffer?.length) {
    throw new AppError("File foto kosong", 400, "VALIDATION_ERROR");
  }

  const config = ambilKonfigurasi();
  const accessToken = await ambilAccessToken(config);
  const hasil = await unggahFile({
    accessToken,
    folderId: config.folderId,
    buffer: file.buffer,
    mimetype: file.mimetype,
    originalName: file.originalname,
  });

  await aturPublik(accessToken, hasil.id);

  return {
    fileId: hasil.id,
    name: hasil.name,
    webViewLink: hasil.webViewLink,
    url: `https://drive.google.com/thumbnail?id=${encodeURIComponent(hasil.id)}&sz=w1600`,
  };
}
