import {
  ambilDaftarMenu,
  ambilMenuById,
  tambahMenu,
  ubahMenu,
  hapusMenu,
} from "../services/menuService.js";
import {
  uploadKeGoogleDrive,
  hapusFileGoogleDrive,
  ambilFileIdDriveDariUrl,
  unduhFileDriveSebagaiWebp,
} from "../utils/googleDrive.js";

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

    // Gambar baru sudah tersimpan; hapus file lama dari Drive.
    if (fileIdLama && photoUrl) {
      await hapusFileGoogleDrive([fileIdLama]);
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
    await hapusMenu(req.params.id);
    res.status(200).json({ message: "Menu berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}
