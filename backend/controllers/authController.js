import {
  registrasi,
  kirimOtp,
  verifikasiOtp,
  loginGoogle,
  login,
  kirimOtpReset,
  verifikasiOtpReset,
  resetPassword as resetPasswordService,
} from "../services/authService.js";
import {
  buatAccessToken,
  buatRefreshToken,
  verifikasiRefreshToken,
} from "../utils/jwt.js";
import {
  REFRESH_COOKIE_NAME,
  pasangRefreshCookie,
  hapusRefreshCookie,
} from "../utils/session.js";
import * as Pengguna from "../models/penggunaModel.js";
import AppError from "../utils/AppError.js";

function dataUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

function tujuanSetelahLogin(role) {
  return role === "admin" ? "/admin/dashboard" : "/";
}

function buatSession(res, user) {
  const accessToken = buatAccessToken(user);
  const refreshToken = buatRefreshToken(user);
  pasangRefreshCookie(res, refreshToken);
  return accessToken;
}

export async function register(req, res, next) {
  try {
    const user = await registrasi(req.body ?? {});
    res.status(201).json({
      message: "Registrasi berhasil, silakan cek email untuk kode OTP",
      user: dataUser(user),
    });
  } catch (err) {
    next(err);
  }
}

export async function sendOtp(req, res, next) {
  try {
    const hasil = await kirimOtp(req.body ?? {});
    res.status(200).json({ message: "Kode OTP telah dikirim ke email", ...hasil });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    const hasil = await verifikasiOtp(req.body ?? {});
    const accessToken = buatSession(res, hasil.user);

    res.status(200).json({
      message: "Email berhasil diverifikasi",
      emailVerified: true,
      user: dataUser(hasil.user),
      accessToken,
      redirectTo: "/verifikasi-sukses",
    });
  } catch (err) {
    next(err);
  }
}

export async function googleLogin(req, res, next) {
  try {
    const { user, baru } = await loginGoogle(req.body ?? {});
    const accessToken = buatSession(res, user);

    res.status(200).json({
      message: baru
        ? "Registrasi dengan Google berhasil"
        : "Login dengan Google berhasil",
      isNewUser: baru,
      user: dataUser(user),
      accessToken,
      redirectTo: "/",
    });
  } catch (err) {
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const user = await login(req.body ?? {});
    const accessToken = buatSession(res, user);

    res.status(200).json({
      message: "Login berhasil",
      user: dataUser(user),
      accessToken,
      redirectTo: tujuanSetelahLogin(user.role),
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];
    if (!token) {
      throw new AppError("Sesi tidak ditemukan", 401, "UNAUTHENTICATED");
    }

    const payload = verifikasiRefreshToken(token);
    const user = await Pengguna.findPenggunaById(payload.sub);
    if (!user) {
      throw new AppError("Akun tidak ditemukan", 401, "UNAUTHENTICATED");
    }

    const accessToken = buatSession(res, user);

    res.status(200).json({
      message: "Sesi diperbarui",
      user: dataUser(user),
      accessToken,
      redirectTo: tujuanSetelahLogin(user.role),
    });
  } catch (err) {
    if (err.status === 401) hapusRefreshCookie(res);
    next(err);
  }
}

export async function logout(req, res) {
  hapusRefreshCookie(res);
  res.status(200).json({ message: "Logout berhasil" });
}

export async function me(req, res, next) {
  try {
    const user = await Pengguna.findPenggunaById(req.user.sub);
    if (!user) {
      throw new AppError("Akun tidak ditemukan", 401, "UNAUTHENTICATED");
    }
    res.status(200).json({ user: dataUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const hasil = await kirimOtpReset(req.body ?? {});
    res.status(200).json({
      message: "Kode OTP reset kata sandi telah dikirim ke email",
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyResetOtp(req, res, next) {
  try {
    const hasil = await verifikasiOtpReset(req.body ?? {});
    res.status(200).json({ message: "Kode OTP valid", ...hasil });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const hasil = await resetPasswordService(req.body ?? {});
    res.status(200).json({
      message: "Kata sandi berhasil diperbarui, silakan login kembali",
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}
