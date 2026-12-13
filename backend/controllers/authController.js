import {
  registrasi,
  kirimOtp,
  verifikasiOtp,
  loginGoogle,
  login,
  kirimOtpReset,
  verifikasiOtpReset,
  resetPassword as resetPasswordService,
  getProfil,
  updateProfil,
  ubahPassword,
  mintaUbahEmail,
  konfirmasiUbahEmail,
  hapusAkun,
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
import {
  uploadKeGoogleDrive,
  hapusFileGoogleDrive,
  ambilFileIdDriveDariUrl,
  unduhFileDriveSebagaiWebp,
} from "../utils/googleDrive.js";

function dataUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    profilePicture: user.photo_url || null,
    joinedAt: user.created_at || null,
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

export async function updateProfile(req, res, next) {
  let uploadedFileIds = [];
  let fileIdLama = null;
  let photoUrlLama = null;

  try {
    const profilLama = await getProfil(req.user.sub).catch(() => null);
    photoUrlLama = profilLama?.photo_url || null;
    fileIdLama = ambilFileIdDriveDariUrl(photoUrlLama);

    let photoUrl;
    let hasPhotoUrl = false;

    if (req.file) {
      const hasil = await uploadKeGoogleDrive(req.file);
      uploadedFileIds = [hasil.fileId];
      photoUrl = hasil.url;
      hasPhotoUrl = true;
    } else if (req.body?.photo_url !== undefined) {
      photoUrl = req.body.photo_url;
      hasPhotoUrl = true;

      // URL foto yang sama dengan yang tersimpan diupload ulang sebagai WebP.
      if (fileIdLama && photoUrl === photoUrlLama) {
        try {
          const hasil = await unduhFileDriveSebagaiWebp(fileIdLama);
          uploadedFileIds = [hasil.fileId];
          photoUrl = hasil.url;
        } catch (err) {
          console.error("Konversi ulang foto profil lama gagal:", err.message);
        }
      }
    } else if (fileIdLama) {
      // Edit profil tanpa menyentuh foto: foto lama tetap diupload ulang
      // sebagai WebP agar hasil edit selalu tersimpan sebagai WebP.
      try {
        const hasil = await unduhFileDriveSebagaiWebp(fileIdLama);
        uploadedFileIds = [hasil.fileId];
        photoUrl = hasil.url;
        hasPhotoUrl = true;
      } catch (err) {
        console.error("Konversi ulang foto profil lama gagal:", err.message);
      }
    }

    const user = await updateProfil(req.user.sub, {
      name: req.body?.name,
      phone: req.body?.phone,
      photoUrl,
      hasPhotoUrl,
    });
    uploadedFileIds = [];

    // Foto profil sudah terganti; hapus file lama dari Drive.
    if (fileIdLama && hasPhotoUrl && photoUrl !== photoUrlLama) {
      await hapusFileGoogleDrive([fileIdLama]);
    }

    // Refresh token tetap memakai email/role yang sama; access token baru
    // dikembalikan tidak wajib karena sesi user tetap berjalan.
    res.status(200).json({
      message: "Profil berhasil diperbarui",
      user: dataUser(user),
    });
  } catch (err) {
    await hapusFileGoogleDrive(uploadedFileIds);
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const hasil = await ubahPassword(req.user.sub, req.body ?? {});
    res.status(200).json({
      message: "Password berhasil diperbarui",
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}

export async function requestEmailChange(req, res, next) {
  try {
    const hasil = await mintaUbahEmail(req.user.sub, req.body ?? {});
    res.status(200).json({
      message: "Kode OTP ubah email telah dikirim ke email baru",
      ...hasil,
    });
  } catch (err) {
    next(err);
  }
}

export async function confirmEmailChange(req, res, next) {
  try {
    const hasil = await konfirmasiUbahEmail(req.user.sub, req.body ?? {});
    const accessToken = buatSession(res, hasil.user);
    res.status(200).json({
      message: "Email berhasil diperbarui",
      email: hasil.email,
      user: dataUser(hasil.user),
      accessToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    await hapusAkun(req.user.sub);
    hapusRefreshCookie(res);
    res.status(200).json({ message: "Akun berhasil dihapus" });
  } catch (err) {
    next(err);
  }
}
