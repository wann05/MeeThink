import jwt from "jsonwebtoken";
import AppError from "./AppError.js";

function ambilSecret(nama) {
  const value = process.env[nama];
  if (!value) {
    throw new AppError(`Konfigurasi ${nama} belum diatur`, 500);
  }
  return value;
}

export function buatAccessToken(user) {
  return jwt.sign(
    { sub: String(user.id), email: user.email, role: user.role },
    ambilSecret("JWT_ACCESS_SECRET"),
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m" },
  );
}

export function buatRefreshToken(user) {
  return jwt.sign(
    { sub: String(user.id), type: "refresh" },
    ambilSecret("JWT_REFRESH_SECRET"),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" },
  );
}

export function verifikasiAccessToken(token) {
  try {
    const payload = jwt.verify(token, ambilSecret("JWT_ACCESS_SECRET"));
    if (payload.type === "refresh") throw new Error("Tipe token salah");
    return payload;
  } catch {
    throw new AppError(
      "Sesi tidak valid atau sudah kedaluwarsa",
      401,
      "INVALID_TOKEN",
    );
  }
}

export function verifikasiRefreshToken(token) {
  try {
    const payload = jwt.verify(token, ambilSecret("JWT_REFRESH_SECRET"));
    if (payload.type !== "refresh") throw new Error("Tipe token salah");
    return payload;
  } catch {
    throw new AppError(
      "Refresh token tidak valid atau sudah kedaluwarsa",
      401,
      "INVALID_REFRESH_TOKEN",
    );
  }
}
