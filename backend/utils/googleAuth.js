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
