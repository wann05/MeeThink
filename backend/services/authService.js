import crypto from "crypto";
import bcrypt from "bcryptjs";
import pool from "../config/database.js";
import AppError from "../utils/AppError.js";
import * as Pengguna from "../models/penggunaModel.js";
import * as Token from "../models/tokenVerifikasiModel.js";
import { kirimEmailOtp } from "../utils/mailer.js";
import {
  verifikasiIdTokenGoogle,
  verifikasiAccessTokenGoogle,
} from "../utils/googleAuth.js";
import {
  ambilFileIdDriveDariUrl,
  hapusFileGoogleDrive,
} from "../utils/googleDrive.js";

const MASA_BERLAKU_OTP_MS = 5 * 60 * 1000;
const JEDA_KIRIM_ULANG_MS = 60 * 1000;

function buatKodeOtp() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, "0");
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

async function pastikanBolehKirimUlang(user, purpose = null) {
  const token = await Token.findLatestActiveToken(user.id, purpose);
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
  try {
    await kirimEmailOtp({ to: user.email, otp, namaUser: user.name });
  } catch (err) {
    // Pengiriman gagal: hapus token yang baru dibuat agar pengguna tidak
    // terkunci cooldown 60 detik padahal email tidak pernah terkirim.
    await Token.deleteUnusedTokens(user.id).catch(() => {});
    throw err;
  }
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
  if (!/^\d{6}$/.test(kodeOtp)) {
    throw new AppError("Kode OTP harus 6 digit angka", 400, "INVALID_OTP");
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

export async function loginGoogle({ idToken, accessToken }) {
  const tokenId = typeof idToken === "string" ? idToken.trim() : "";
  const tokenAkses = typeof accessToken === "string" ? accessToken.trim() : "";
  if (!tokenId && !tokenAkses) {
    throw new AppError("Token Google wajib diisi", 400, "VALIDATION_ERROR");
  }

  const payload = tokenAkses
    ? await verifikasiAccessTokenGoogle(tokenAkses)
    : await verifikasiIdTokenGoogle(tokenId);

  if (!payload?.email) {
    throw new AppError(
      "Akun Google tidak memiliki email",
      400,
      "GOOGLE_EMAIL_REQUIRED",
    );
  }
  if (payload.email_verified !== true && payload.email_verified !== "true") {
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
  if (!/^\d{6}$/.test(kodeOtp)) {
    throw new AppError("Kode OTP harus 6 digit angka", 400, "INVALID_OTP");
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

function validasiNamaProfil(value) {
  const name = String(value ?? "").trim();
  if (!name) {
    throw new AppError("Nama lengkap wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (name.length > 150) {
    throw new AppError("Nama lengkap maksimal 150 karakter", 400, "VALIDATION_ERROR");
  }
  return name;
}

function validasiTeleponProfil(value) {
  const phone = String(value ?? "").trim();
  if (!phone) {
    throw new AppError("Nomor telepon wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (!/^\+?[0-9\s()-]+$/.test(phone)) {
    throw new AppError(
      "Nomor telepon hanya boleh berisi angka dan simbol +, -, spasi, atau tanda kurung",
      400,
      "VALIDATION_ERROR",
    );
  }
  const jumlahDigit = phone.replace(/\D/g, "").length;
  if (jumlahDigit < 9 || jumlahDigit > 15) {
    throw new AppError(
      "Nomor telepon harus terdiri dari 9 sampai 15 digit",
      400,
      "VALIDATION_ERROR",
    );
  }
  return phone;
}

function validasiUrlFotoProfil(value) {
  const url = String(value ?? "").trim();
  if (!url) return null;

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new AppError("URL foto profil tidak valid", 400, "VALIDATION_ERROR");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new AppError(
      "URL foto profil harus memakai http/https",
      400,
      "VALIDATION_ERROR",
    );
  }
  return url;
}

export async function getProfil(userId) {
  const user = await Pengguna.findPenggunaById(userId);
  if (!user) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }
  return user;
}

export async function updateProfil(userId, { name, phone, photoUrl, hasPhotoUrl = false }) {
  const current = await Pengguna.findPenggunaById(userId);
  if (!current) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }

  const finalPhotoUrl = hasPhotoUrl
    ? validasiUrlFotoProfil(photoUrl)
    : current.photo_url || null;

  const updated = await Pengguna.updateProfil(userId, {
    name: validasiNamaProfil(name),
    phone: validasiTeleponProfil(phone),
    photoUrl: finalPhotoUrl,
  });
  if (!updated) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }
  return updated;
}

export async function ubahPassword(userId, { oldPassword, newPassword, confirmPassword }) {
  if (typeof oldPassword !== "string" || !oldPassword) {
    throw new AppError("Password lama wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    throw new AppError("Kata sandi minimal 8 karakter", 400, "VALIDATION_ERROR");
  }
  if (confirmPassword !== undefined && confirmPassword !== newPassword) {
    throw new AppError(
      "Konfirmasi password baru harus sama dengan password baru",
      400,
      "VALIDATION_ERROR",
    );
  }

  const user = await Pengguna.findPenggunaAuthById(userId);
  if (!user) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }
  if (!user.password_hash) {
    throw new AppError(
      "Akun ini terdaftar dengan Google. Gunakan lupa kata sandi untuk membuat password.",
      400,
      "GOOGLE_ACCOUNT",
    );
  }

  const cocokLama = await bcrypt.compare(oldPassword, user.password_hash);
  if (!cocokLama) {
    throw new AppError("Password lama salah", 401, "WRONG_PASSWORD");
  }

  const samaDenganLama = await bcrypt.compare(newPassword, user.password_hash);
  if (samaDenganLama) {
    throw new AppError(
      "Password baru harus berbeda dari password lama",
      400,
      "VALIDATION_ERROR",
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await Pengguna.updatePassword(user.id, passwordHash);
  return { email: user.email };
}

export async function mintaUbahEmail(userId, { newEmail }) {
  const current = await Pengguna.findPenggunaById(userId);
  if (!current) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }

  const emailBaru = normalisasiEmail(newEmail);
  if (emailBaru === String(current.email).trim().toLowerCase()) {
    throw new AppError("Email baru harus berbeda dari email saat ini", 400, "VALIDATION_ERROR");
  }

  const existing = await Pengguna.findPenggunaByEmail(emailBaru);
  if (existing && String(existing.id) !== String(userId)) {
    throw new AppError("Email sudah terdaftar", 409, "EMAIL_TAKEN");
  }

  await pastikanBolehKirimUlang(current, "email_change");

  const otp = buatKodeOtp();
  const tokenHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(Date.now() + MASA_BERLAKU_OTP_MS);

  await Token.deleteUnusedTokens(userId, "email_change");
  await Token.createToken({
    userId,
    tokenHash,
    expiresAt,
    purpose: "email_change",
    email: emailBaru,
  });
  try {
    await kirimEmailOtp({ to: emailBaru, otp, namaUser: current.name });
  } catch (err) {
    await Token.deleteUnusedTokens(userId, "email_change").catch(() => {});
    throw err;
  }

  return {
    email: emailBaru,
    berlakuDetik: MASA_BERLAKU_OTP_MS / 1000,
    cooldownDetik: JEDA_KIRIM_ULANG_MS / 1000,
  };
}

export async function konfirmasiUbahEmail(userId, { otp }) {
  const kodeOtp = String(otp ?? "").trim();
  if (!/^\d{6}$/.test(kodeOtp)) {
    throw new AppError("Kode OTP harus 6 digit angka", 400, "INVALID_OTP");
  }

  const token = await Token.findLatestActiveToken(userId, "email_change");
  if (!token) {
    throw new AppError("Kode OTP tidak ditemukan, silakan kirim ulang", 400, "OTP_NOT_FOUND");
  }
  if (new Date(token.expires_at).getTime() < Date.now()) {
    throw new AppError("Kode OTP sudah kedaluwarsa", 400, "OTP_EXPIRED");
  }

  const cocok = await bcrypt.compare(kodeOtp, token.token_hash);
  if (!cocok) throw new AppError("Kode OTP salah", 400, "INVALID_OTP");

  const emailBaru = token.email;
  if (!emailBaru) {
    throw new AppError("Permintaan ubah email tidak ditemukan, silakan kirim ulang", 400, "OTP_NOT_FOUND");
  }

  const existing = await Pengguna.findPenggunaByEmail(emailBaru);
  if (existing && String(existing.id) !== String(userId)) {
    throw new AppError("Email sudah terdaftar", 409, "EMAIL_TAKEN");
  }

  await Token.markTokenUsed(token.id);
  const updated = await Pengguna.updateEmailById(userId, emailBaru);
  if (!updated) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }
  return { email: updated.email, user: updated };
}

export async function hapusAkun(userId) {
  const current = await Pengguna.findPenggunaById(userId);
  if (!current) {
    throw new AppError("Akun tidak ditemukan", 404, "NOT_FOUND");
  }

  const fileIdFoto = ambilFileIdDriveDariUrl(current.photo_url);
  if (fileIdFoto) {
    await hapusFileGoogleDrive([fileIdFoto]).catch(() => {});
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await Pengguna.hapusAkunPengguna(userId, client);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  return { deleted: true };
}
