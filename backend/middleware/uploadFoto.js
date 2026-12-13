import multer from "multer";
import AppError from "../utils/AppError.js";

const MAKS_UKURAN_FOTO = 5 * 1024 * 1024;
// Format yang bisa dibaca sharp; semuanya dikonversi ke WebP sebelum disimpan.
const MIME_DIIZINKAN = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/tiff",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAKS_UKURAN_FOTO },
  fileFilter: (req, file, callback) => {
    if (!MIME_DIIZINKAN.has(file.mimetype)) {
      return callback(
        new AppError(
          "Format foto harus JPG, PNG, WEBP, GIF, AVIF, atau TIFF",
          400,
          "UPLOAD_INVALID_TYPE",
        ),
      );
    }
    callback(null, true);
  },
});

function tanganiErrorUpload(err, next) {
  if (!err) return next();

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return next(
        new AppError("Ukuran foto maksimal 5 MB", 400, "UPLOAD_INVALID_SIZE"),
      );
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return next(
        new AppError("Jumlah file foto melebihi batas", 400, "UPLOAD_INVALID"),
      );
    }
    return next(new AppError("Upload foto gagal", 400, "UPLOAD_INVALID"));
  }
  next(err);
}

export function uploadFoto(req, res, next) {
  upload.single("foto")(req, res, (err) => tanganiErrorUpload(err, next));
}

export function uploadFotoRuangan(req, res, next) {
  upload.fields([
    { name: "foto_0", maxCount: 1 },
    { name: "foto_1", maxCount: 1 },
    { name: "foto_2", maxCount: 1 },
  ])(req, res, (err) => tanganiErrorUpload(err, next));
}
