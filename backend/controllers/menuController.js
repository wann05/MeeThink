import {
  ambilDaftarMenu,
  ambilMenuById,
  tambahMenu,
  ubahMenu,
  hapusMenu,
  adaMenuAktifLainByFileIdFoto,
} from "../services/menuService.js";
import {
  uploadKeGoogleDrive,
  hapusFileGoogleDrive,
  hapusFileGoogleDriveDenganLaporan,
  ambilFileIdDriveDariUrl,
  unduhFileDriveSebagaiWebp,
} from "../utils/googleDrive.js";
import AppError from "../utils/AppError.js";

function siapkanPayload(req, photoUrl) {
  const body = req.body ?? {};
  const payload = { ...body };

  if (photoUrl) {
    payload.photo_url = photoUrl;
  } else if (body.existing_photo !== undefined) {
    payload.photo_url = body.existing_photo;
  }
  return payload;
}

export async function getAll(req, res, next) {
  try {
    const data = await ambilDaftarMenu();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getAllPublic(req, res, next) {
  try {
    const data = await ambilDaftarMenu();
    const tersedia = data.filter((menu) => menu.status === "tersedia");
    res.status(200).json({ data: tersedia });
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const data = await ambilMenuById(req.params.id);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function create(req, res, next) {
  let uploadedFileIds = [];

  try {
    let photoUrl;
    if (req.file) {
      const hasil = await uploadKeGoogleDrive(req.file);
      uploadedFileIds = [hasil.fileId];
      photoUrl = hasil.url;
    }

    const data = await tambahMenu(siapkanPayload(req, photoUrl));
    uploadedFileIds = [];

    res.status(201).json({
      message: "Menu berhasil ditambahkan",
      data,
    });
  } catch (err) {
    await hapusFileGoogleDrive(uploadedFileIds);
    next(err);
  }
}

export async function update(req, res, next) {
  let uploadedFileIds = [];
  let fileIdLama = null;

  try {
    const menuLama = await ambilMenuById(req.params.id).catch(() => null);
    fileIdLama = ambilFileIdDriveDariUrl(menuLama?.photo_url);

    let photoUrl;
    if (req.file) {
      const hasil = await uploadKeGoogleDrive(req.file);
      uploadedFileIds = [hasil.fileId];
      photoUrl = hasil.url;
    } else if (fileIdLama) {
      // Edit tanpa mengganti gambar: gambar lama di-upload ulang sebagai
      // WebP agar hasil edit selalu tersimpan sebagai WebP.
      try {
        const hasil = await unduhFileDriveSebagaiWebp(fileIdLama);
        uploadedFileIds = [hasil.fileId];
        photoUrl = hasil.url;
      } catch (err) {
        console.error("Konversi ulang foto menu lama gagal:", err.message);
      }
    }

    const data = await ubahMenu(req.params.id, siapkanPayload(req, photoUrl));
    uploadedFileIds = [];

    // Gambar baru sudah tersimpan; hapus file lama dari Drive, kecuali
    // masih dipakai menu aktif lain.
    if (fileIdLama && photoUrl) {
      const masihDipakai = await adaMenuAktifLainByFileIdFoto(
        fileIdLama,
        req.params.id,
      ).catch(() => false);
      if (!masihDipakai) {
        const laporan = await hapusFileGoogleDriveDenganLaporan([fileIdLama]);
        if (laporan.failedFileIds.length) {
          console.error("Foto lama menu gagal dihapus dari Google Drive:", laporan);
        }
      }
    }

    res.status(200).json({
      message: "Menu berhasil diperbarui",
      data,
    });
  } catch (err) {
    await hapusFileGoogleDrive(uploadedFileIds);
    next(err);
  }
}

export async function remove(req, res, next) {
  try {
    const menuLama = await ambilMenuById(req.params.id).catch(() => null);
    const fileIdLama = ambilFileIdDriveDariUrl(menuLama?.photo_url);

    let laporan = {
      deletedFileIds: [],
      notFoundFileIds: [],
      failedFileIds: [],
    };

    // Hapus fotonya dulu dari Google Drive (kecuali dipakai menu aktif
    // lain). File lama milik akun Drive sebelumnya akan "notFound" oleh
    // token baru — itu tidak menghalangi penghapusan menu di DB, tetapi
    // kegagalan nyata (failed) membatalkan proses.
    if (fileIdLama) {
      const masihDipakai = await adaMenuAktifLainByFileIdFoto(
        fileIdLama,
        req.params.id,
      ).catch(() => false);
      if (!masihDipakai) {
        laporan = await hapusFileGoogleDriveDenganLaporan([fileIdLama]);
      }
    }

    if (laporan.failedFileIds.length) {
      throw new AppError(
        "Foto menu gagal dihapus dari Google Drive. Menu belum dihapus.",
        502,
        "DRIVE_DELETE_FAILED",
      );
    }

    await hapusMenu(req.params.id);
    res.status(200).json({ message: "Menu berhasil dihapus", driveCleanup: laporan });
  } catch (err) {
    next(err);
  }
}
