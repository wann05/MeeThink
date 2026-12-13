import sharp from "sharp";
import AppError from "./AppError.js";

/**
 * Ubah buffer gambar apa pun (JPEG/PNG/GIF/AVIF/TIFF/WebP) menjadi WebP
 * agar file yang disimpan lebih ringan dan cepat di-fetch.
 * Metadata EXIF dibuang (termasuk lokasi GPS) dan orientasi EXIF
 * diterapkan ke piksel supaya foto tidak miring.
 */
export async function konversiKeWebp(buffer) {
  try {
    const { data, info } = await sharp(buffer)
      .rotate()
      .webp({ quality: 80, effort: 4 })
      .toBuffer({ resolveWithObject: true });

    return {
      bufferWebp: data,
      width: info.width,
      height: info.height,
      size: data.length,
    };
  } catch {
    throw new AppError(
      "Foto tidak valid atau rusak",
      400,
      "UPLOAD_INVALID_TYPE",
    );
  }
}
