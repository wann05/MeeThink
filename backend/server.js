import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import ruanganRoutes, { publicRuanganRouter } from "./routes/ruanganRoutes.js";
import menuRoutes, { publicMenuRouter } from "./routes/menuRoutes.js";
import pembayaranRoutes, {
  reservasiRouter,
  adminBookingRouter,
  adminTransaksiRouter,
  adminMeefoodRouter,
  adminDashboardRouter,
  meefoodRouter,
  transaksiRouter,
} from "./routes/pembayaranRoutes.js";
import gambarRoutes from "./routes/gambarRoutes.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
// Origin frontend untuk CORS dibaca dari FRONTEND_URL di .env (boleh lebih dari
// satu, pisahkan dengan koma). Selain itu origin pengembangan lokal
// (localhost/127.0.0.1/IP privat LAN, port berapa pun) selalu diizinkan
// agar frontend tetap bisa diakses dari laptop/HP tanpa mengedit .env
// setiap kali IP berubah.
const FRONTEND_URL = new Set(
  (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean),
);
const ORIGIN_DEV_LOKAL =
  /^https?:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(:\d+)?$/;

function originDiizinkan(origin) {
  if (!origin) return true; // panggilan non-browser (curl/Postman)
  if (FRONTEND_URL.has(origin)) return true;
  return ORIGIN_DEV_LOKAL.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (originDiizinkan(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/ruangan", publicRuanganRouter);
app.use("/api/admin/ruangan", ruanganRoutes);
app.use("/api/menu", publicMenuRouter);
app.use("/api/admin/menu", menuRoutes);
app.use("/api/reservasi", reservasiRouter);
app.use("/api/admin/booking", adminBookingRouter);
app.use("/api/admin/transaksi", adminTransaksiRouter);
app.use("/api/admin/meefood", adminMeefoodRouter);
app.use("/api/admin/dashboard", adminDashboardRouter);
app.use("/api/meefood", meefoodRouter);
app.use("/api/transaksi", transaksiRouter);
app.use("/api/gambar", gambarRoutes);
app.use("/api/pembayaran", pembayaranRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.status(200).json({ message: "MeetThink API berjalan" });
});

// Route tidak dikenal: balas JSON 404 (bukan HTML default Express) supaya
// frontend bisa menampilkan pesan yang terbaca.
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan", code: "NOT_FOUND" });
});

app.use(errorHandler); // harus paling bawah, setelah semua route

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`Server berjalan di http://localhost:${PORT}`),
);
