import AppError from "../utils/AppError.js";
import { verifikasiAccessToken } from "../utils/jwt.js";

export function authRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const [skema, token] = header.split(" ");

  if (skema !== "Bearer" || !token) {
    return next(
      new AppError("Anda harus login terlebih dahulu", 401, "UNAUTHENTICATED"),
    );
  }

  try {
    req.user = verifikasiAccessToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

export function adminOnly(req, res, next) {
  if (req.user?.role !== "admin") {
    return next(new AppError("Akses ditolak, khusus admin", 403, "FORBIDDEN"));
  }
  next();
}
