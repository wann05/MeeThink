import crypto from "crypto";
import bcrypt from "bcryptjs";
import AppError from "../utils/AppError.js";
import * as Pengguna from "../models/penggunaModel.js";
import * as Token from "../models/tokenVerifikasiModel.js";
import { kirimEmailOtp } from "../utils/mailer.js";
import { verifikasiIdTokenGoogle } from "../utils/googleAuth.js";

const MASA_BERLAKU_OTP_MS = 5 * 60 * 1000;
const JEDA_KIRIM_ULANG_MS = 60 * 1000;

function buatKodeOtp() {
  return String(crypto.randomInt(0, 10000)).padStart(4, "0");
}

function normalisasiEmail(email) {
  if (typeof email !== "string" || !email.trim()) {
    throw new AppError("Email wajib diisi", 400, "VALIDATION_ERROR");
  }

  const emailBersih = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
    throw new AppError("Format email tidak valid", 400, "VALIDATION_ERROR");
  }
  return emailBersih;
}

async function pastikanBolehKirimUlang(user) {
  const token = await Token.findLatestActiveToken(user.id);
  if (!token) return;

  const waktuKirim = new Date(token.expires_at).getTime() - MASA_BERLAKU_OTP_MS;
  const sisaMs = JEDA_KIRIM_ULANG_MS - (Date.now() - waktuKirim);

  if (sisaMs > 0) {
    const detik = Math.ceil(sisaMs / 1000);
    throw new AppError(
      `Tunggu ${detik} detik sebelum mengirim ulang kode OTP`,
      429,
      "OTP_COOLDOWN",
    );
  }
}

async function buatDanKirimOtp(user) {
  await pastikanBolehKirimUlang(user);

  const otp = buatKodeOtp();
  const tokenHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(Date.now() + MASA_BERLAKU_OTP_MS);

  await Token.deleteUnusedTokens(user.id);
  await Token.createToken({ userId: user.id, tokenHash, expiresAt });
  await kirimEmailOtp({ to: user.email, otp });
}

export async function registrasi({ name, email, password }) {
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    throw new AppError(
      "Nama, email, dan kata sandi wajib diisi",
      400,
      "VALIDATION_ERROR",
    );
  }

  const emailBersih = normalisasiEmail(email);

  if (password.length < 8) {
    throw new AppError("Kata sandi minimal 8 karakter", 400, "VALIDATION_ERROR");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  let user;
  try {
    user = await Pengguna.createPengguna({
      name: name.trim(),
      email: emailBersih,
      passwordHash,
    });
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("Email sudah terdaftar", 409, "EMAIL_TAKEN");
    }
    throw err;
  }

  await buatDanKirimOtp(user);
  return user;
}

export async function kirimOtp({ email }) {
  const emailBersih = normalisasiEmail(email);
  const user = await Pengguna.findPenggunaByEmail(emailBersih);

  if (!user) throw new AppError("Email belum terdaftar", 404, "EMAIL_NOT_FOUND");
  if (user.email_verified_at) {
    throw new AppError("Email sudah terverifikasi", 400, "EMAIL_VERIFIED");
  }

  await buatDanKirimOtp(user);
  return {
    email: user.email,
    berlakuDetik: MASA_BERLAKU_OTP_MS / 1000,
    cooldownDetik: JEDA_KIRIM_ULANG_MS / 1000,
  };
}

export async function verifikasiOtp({ email, otp }) {
  const emailBersih = normalisasiEmail(email);

  const kodeOtp = String(otp ?? "").trim();
  if (!/^\d{4}$/.test(kodeOtp)) {
    throw new AppError("Kode OTP harus 4 digit angka", 400, "INVALID_OTP");
  }

  const user = await Pengguna.findPenggunaByEmail(emailBersih);
  if (!user) throw new AppError("Email belum terdaftar", 404, "EMAIL_NOT_FOUND");
  if (user.email_verified_at) {
    throw new AppError("Email sudah terverifikasi", 400, "EMAIL_VERIFIED");
  }

  const token = await Token.findLatestActiveToken(user.id);
  if (!token) {
    throw new AppError(
      "Kode OTP tidak ditemukan, silakan kirim ulang",
      400,
      "OTP_NOT_FOUND",
    );
  }

  if (new Date(token.expires_at).getTime() < Date.now()) {
    throw new AppError("Kode OTP sudah kedaluwarsa", 400, "OTP_EXPIRED");
  }

  const cocok = await bcrypt.compare(kodeOtp, token.token_hash);
  if (!cocok) throw new AppError("Kode OTP salah", 400, "INVALID_OTP");

  await Token.markTokenUsed(token.id);
  await Pengguna.setEmailVerified(user.id);

  const lengkap = await Pengguna.findPenggunaById(user.id);
  return { email: user.email, emailVerified: true, user: lengkap };
}

export async function login({ email, password }) {
  const emailBersih = normalisasiEmail(email);

  if (typeof password !== "string" || !password) {
    throw new AppError("Kata sandi wajib diisi", 400, "VALIDATION_ERROR");
  }

  const user = await Pengguna.findPenggunaForLogin(emailBersih);
  if (!user) throw new AppError("Email belum terdaftar", 404, "EMAIL_NOT_FOUND");

  if (!user.password_hash) {
    throw new AppError(
      "Akun ini terdaftar dengan Google, silakan login dengan Google",
      400,
      "GOOGLE_ACCOUNT",
    );
  }

  const cocok = await bcrypt.compare(password, user.password_hash);
  if (!cocok) {
    throw new AppError("Kata sandi anda salah", 401, "WRONG_PASSWORD");
  }

  if (!user.email_verified_at) {
    throw new AppError(
      "Email belum diverifikasi, silakan verifikasi email terlebih dahulu",
      403,
      "EMAIL_NOT_VERIFIED",
    );
  }

  return user;
}

export async function loginGoogle({ idToken }) {
  if (typeof idToken !== "string" || !idToken.trim()) {
    throw new AppError("idToken Google wajib diisi", 400, "VALIDATION_ERROR");
  }

  const payload = await verifikasiIdTokenGoogle(idToken.trim());

  if (!payload?.email) {
    throw new AppError(
      "Akun Google tidak memiliki email",
      400,
      "GOOGLE_EMAIL_REQUIRED",
    );
  }
  if (!payload.email_verified) {
    throw new AppError(
      "Email akun Google belum terverifikasi",
      400,
      "GOOGLE_EMAIL_UNVERIFIED",
    );
  }

  const emailBersih = payload.email.trim().toLowerCase();
  const nama =
    (payload.name && payload.name.trim()) || emailBersih.split("@")[0];

  let hasil;
  try {
    hasil = await Pengguna.upsertPenggunaGoogle({
      name: nama,
      email: emailBersih,
      googleId: payload.sub,
    });
  } catch (err) {
    if (err.code === "23514") {
      throw new AppError(
        "Email ini terdaftar sebagai akun admin dan tidak dapat memakai login Google",
        409,
        "GOOGLE_ACCOUNT_CONFLICT",
      );
    }
    throw err;
  }

  return { user: hasil.user, baru: hasil.baru };
}

async function ambilTokenResetValid({ email, otp }) {
  const emailBersih = normalisasiEmail(email);

  const kodeOtp = String(otp ?? "").trim();
  if (!/^\d{4}$/.test(kodeOtp)) {
    throw new AppError("Kode OTP harus 4 digit angka", 400, "INVALID_OTP");
  }

  const user = await Pengguna.findPenggunaByEmail(emailBersih);
  if (!user) throw new AppError("Email belum terdaftar", 404, "EMAIL_NOT_FOUND");
  if (!user.email_verified_at) {
    throw new AppError(
      "Email belum diverifikasi, silakan verifikasi email terlebih dahulu",
      400,
      "EMAIL_NOT_VERIFIED",
    );
  }

  const token = await Token.findLatestActiveToken(user.id);
  if (!token) {
    throw new AppError(
      "Kode OTP tidak ditemukan, silakan kirim ulang",
      400,
      "OTP_NOT_FOUND",
    );
  }

  if (new Date(token.expires_at).getTime() < Date.now()) {
    throw new AppError("Kode OTP sudah kedaluwarsa", 400, "OTP_EXPIRED");
  }

  const cocok = await bcrypt.compare(kodeOtp, token.token_hash);
  if (!cocok) throw new AppError("Kode OTP salah", 400, "INVALID_OTP");

  return { user, token };
}

export async function kirimOtpReset({ email }) {
  const emailBersih = normalisasiEmail(email);
  const user = await Pengguna.findPenggunaByEmail(emailBersih);

  if (!user) throw new AppError("Email belum terdaftar", 404, "EMAIL_NOT_FOUND");
  if (!user.email_verified_at) {
    throw new AppError(
      "Email belum diverifikasi, silakan verifikasi email terlebih dahulu",
      400,
      "EMAIL_NOT_VERIFIED",
    );
  }

  await buatDanKirimOtp(user);
  return {
    email: user.email,
    berlakuDetik: MASA_BERLAKU_OTP_MS / 1000,
    cooldownDetik: JEDA_KIRIM_ULANG_MS / 1000,
  };
}

export async function verifikasiOtpReset({ email, otp }) {
  const { user } = await ambilTokenResetValid({ email, otp });
  return { email: user.email, valid: true };
}

export async function resetPassword({ email, otp, password }) {
  if (typeof password !== "string" || password.length < 8) {
    throw new AppError("Kata sandi minimal 8 karakter", 400, "VALIDATION_ERROR");
  }

  const { user, token } = await ambilTokenResetValid({ email, otp });

  const passwordHash = await bcrypt.hash(password, 10);
  await Pengguna.updatePassword(user.id, passwordHash);
  await Token.markTokenUsed(token.id);

  return { email: user.email };
}
