import { ambilGambar } from "../services/gambarService.js";
import AppError from "../utils/AppError.js";

const POLA_FILE_ID = /^[A-Za-z0-9_-]{10,128}$/;

// Proxy gambar: browser mengambil dari origin sendiri, backend yang
// mengunduh dari Drive dengan OAuth. Isi file berdasarkan fileId yang
// immutable, jadi aman di-cache lama + dukung conditional request.
export async function getGambar(req, res, next) {
  try {
    const fileId = String(req.params.fileId ?? "").trim();
    if (!POLA_FILE_ID.test(fileId)) {
      throw new AppError("Gambar tidak ditemukan", 404, "NOT_FOUND");
    }

    const gambar = await ambilGambar(fileId);
    if (!gambar) {
      throw new AppError("Gambar tidak ditemukan", 404, "NOT_FOUND");
    }

    res.setHeader("Content-Type", gambar.mimeType);
    res.setHeader(
      "Cache-Control",
      "public, max-age=31536000, immutable",
    );
    if (gambar.etag) {
      res.setHeader("ETag", gambar.etag);
      if (req.headers["if-none-match"] === gambar.etag) {
        return res.status(304).end();
      }
    }

    return res.status(200).send(gambar.buffer);
  } catch (err) {
    return next(err);
  }
}
