import {
  ambilOpsiRuangan,
  ambilCatatanReservasi,
  ambilDaftarRuangan,
  ambilRuanganById,
  ambilKetersediaanUnit,
  ambilFotoRuangan,
  ambilFileIdMasihDipakai,
  tambahRuangan,
  ubahRuangan,
  ubahStatusRuangan,
  hapusRuangan,
} from "../services/ruanganService.js";
import {
  uploadKeGoogleDrive,
  hapusFileGoogleDrive,
  hapusFileGoogleDriveDenganLaporan,
  ambilFileIdDriveDariUrl,
  unduhFileDriveSebagaiWebp,
} from "../utils/googleDrive.js";
import AppError from "../utils/AppError.js";

function parseFasilitas(value) {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];

  const teks = value.trim();
  if (!teks) return [];

  try {
    const parsed = JSON.parse(teks);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return teks
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
}

async function prosesFotoRuangan(req) {
  const uploadedFileIds = [];
  const photos = [];

  try {
    for (let index = 0; index < 3; index += 1) {
      const file = req.files?.[`foto_${index}`]?.[0];
      const existing = String(
        req.body?.[`existing_photo_${index}`] ?? "",
      ).trim();

      if (file) {
        const hasil = await uploadKeGoogleDrive(file);
        uploadedFileIds.push(hasil.fileId);
        photos.push({ url: hasil.url, fileId: hasil.fileId });
      } else if (existing) {
        // Foto yang dipertahankan saat edit juga di-upload ulang sebagai
        // WebP; file lama bersih oleh bersihkanFotoLamaSetelahUpdate
        // (khusus update) atau tetap dipakai ruangan lain (create).
        const fileIdLama = ambilFileIdDriveDariUrl(existing);
        let dikonversi = false;

        if (fileIdLama) {
          try {
            const hasil = await unduhFileDriveSebagaiWebp(fileIdLama);
            uploadedFileIds.push(hasil.fileId);
            photos.push({ url: hasil.url, fileId: hasil.fileId });
            dikonversi = true;
          } catch (err) {
            console.error(
              "Konversi ulang foto ruangan lama gagal:",
              err.message,
            );
          }
        }

        if (!dikonversi) {
          photos.push({ url: existing, fileId: fileIdLama });
        }
      }
    }

    return { photos, uploadedFileIds };
  } catch (err) {
    await hapusFileGoogleDrive(uploadedFileIds);
    throw err;
  }
}

function siapkanPayload(req, photos) {
  const body = req.body ?? {};
  const payload = {
    ...body,
    fasilitas: parseFasilitas(body.fasilitas),
  };

  if (Array.isArray(photos)) payload.photos = photos;
  return payload;
}

function kumpulkanFileId(photos) {
  return [
    ...new Set(
      (Array.isArray(photos) ? photos : [])
        .map((photo) => String(photo?.fileId ?? "").trim())
        .filter(Boolean),
    ),
  ];
}

async function saringFileIdUntukDihapus(fileIds, roomId, keepFileIds = new Set()) {
  const kandidat = [...new Set(fileIds)].filter(
    (fileId) => fileId && !keepFileIds.has(fileId),
  );
  if (!kandidat.length) return [];

  const dipakaiLain = await ambilFileIdMasihDipakai(kandidat, roomId);
  return kandidat.filter((fileId) => !dipakaiLain.includes(fileId));
}

async function bersihkanFotoLamaSetelahUpdate(roomId, fotoLama) {
  try {
    // Jika daftar foto terbaru gagal dimuat, batalkan pembersihan.
    // Memperlakukan kegagalan sebagai daftar kosong akan ikut menghapus
    // foto yang sebenarnya masih dipakai ruangan ini.
    let fotoBaru;
    try {
      fotoBaru = await ambilFotoRuangan(roomId);
    } catch (err) {
      console.error(
        "Pembersihan foto lama dibatalkan, gagal memuat foto terbaru:",
        err.message,
      );
      return;
    }
    const fileIdTetapDipakai = new Set(kumpulkanFileId(fotoBaru));
    const kandidat = await saringFileIdUntukDihapus(
      kumpulkanFileId(fotoLama),
      roomId,
      fileIdTetapDipakai,
    );
    if (!kandidat.length) return;

    const laporan = await hapusFileGoogleDriveDenganLaporan(kandidat);
    if (laporan.failedFileIds.length) {
      console.error(
        "Foto lama ruangan gagal dibersihkan dari Google Drive:",
        laporan,
      );
    }
  } catch (err) {
    console.error("Pembersihan foto lama ruangan gagal:", err.message);
  }
}

export async function getOpsi(req, res, next) {
  try {
    const data = await ambilOpsiRuangan();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getCatatanReservasi(req, res, next) {
  try {
    const data = await ambilCatatanReservasi();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getAll(req, res, next) {
  try {
    const data = await ambilDaftarRuangan();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getKetersediaan(req, res, next) {
  try {
    const data = await ambilKetersediaanUnit(req.params.id, req.query ?? {});
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const data = await ambilRuanganById(req.params.id);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  let uploadedFileIds = [];

  try {
    let photos;
    if (req.is("multipart/form-data")) {
      const hasilFoto = await prosesFotoRuangan(req);
      uploadedFileIds = hasilFoto.uploadedFileIds;
      photos = hasilFoto.photos;
    }

    const data = await tambahRuangan(siapkanPayload(req, photos));
    uploadedFileIds = [];

    res.status(201).json({
      message: "Ruangan berhasil ditambahkan",
      data,
    });
  } catch (err) {
    await hapusFileGoogleDrive(uploadedFileIds);
    next(err);
  }
}

export async function update(req, res, next) {
  let uploadedFileIds = [];

  try {
    const fotoLama = await ambilFotoRuangan(req.params.id);

    let photos;
    if (req.is("multipart/form-data")) {
      const hasilFoto = await prosesFotoRuangan(req);
      uploadedFileIds = hasilFoto.uploadedFileIds;
      photos = hasilFoto.photos;
    }

    const data = await ubahRuangan(
      req.params.id,
      siapkanPayload(req, photos),
    );
    uploadedFileIds = [];

    await bersihkanFotoLamaSetelahUpdate(req.params.id, fotoLama);

    res.status(200).json({
      message: "Ruangan berhasil diperbarui",
      data,
    });
  } catch (err) {
    await hapusFileGoogleDrive(uploadedFileIds);
    next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const data = await ubahStatusRuangan(req.params.id, req.body ?? {});
    res.status(200).json({
      message: "Status ruangan berhasil diperbarui",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const fotoRuangan = await ambilFotoRuangan(req.params.id);
    const kandidat = await saringFileIdUntukDihapus(
      kumpulkanFileId(fotoRuangan),
      req.params.id,
    );

    let laporan = {
      deletedFileIds: [],
      notFoundFileIds: [],
      failedFileIds: [],
    };
    if (kandidat.length) {
      laporan = await hapusFileGoogleDriveDenganLaporan(kandidat);
    }

    if (laporan.failedFileIds.length) {
      throw new AppError(
        "Sebagian foto ruangan gagal dihapus dari Google Drive. Ruangan belum dihapus.",
        502,
        "DRIVE_DELETE_FAILED",
      );
    }

    const data = await hapusRuangan(req.params.id);
    res.status(200).json({
      message: "Ruangan berhasil dihapus",
      data,
      driveCleanup: laporan,
    });
  } catch (err) {
    next(err);
  }
}

export async function uploadFoto(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError("File foto wajib diunggah", 400, "VALIDATION_ERROR");
    }

    const hasil = await uploadKeGoogleDrive(req.file);
    res.status(201).json({
      message: "Foto berhasil diunggah ke Google Drive",
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}
