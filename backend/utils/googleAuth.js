import { OAuth2Client } from "google-auth-library";
import AppError from "./AppError.js";

export async function verifikasiIdTokenGoogle(idToken) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new AppError("GOOGLE_CLIENT_ID belum diatur di .env", 500);
  }

  const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  } catch {
    throw new AppError(
      "Token Google tidak valid atau sudah kedaluwarsa",
      401,
      "INVALID_GOOGLE_TOKEN",
    );
  }
}

// Verifikasi access token (alur tombol custom frontend via Token Client):
// tokeninfo memastikan token diterbitkan untuk client kita dan belum
// kedaluwarsa, userinfo mengambil profil pemilik token.
export async function verifikasiAccessTokenGoogle(accessToken) {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new AppError("GOOGLE_CLIENT_ID belum diatur di .env", 500);
  }

  const gagal = () =>
    new AppError(
      "Token Google tidak valid atau sudah kedaluwarsa",
      401,
      "INVALID_GOOGLE_TOKEN",
    );

  try {
    const infoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`,
      { signal: AbortSignal.timeout(10000) },
    );
    if (!infoRes.ok) throw gagal();
    const info = await infoRes.json();
    if (
      info?.error ||
      info?.aud !== process.env.GOOGLE_CLIENT_ID ||
      !(Number(info?.expires_in) > 0)
    ) {
      throw gagal();
    }

    const userRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!userRes.ok) throw gagal();
    return userRes.json();
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw gagal();
  }
}
