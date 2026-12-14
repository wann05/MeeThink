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
// satu, pisahkan dengan koma), ditambah default localhost + IP HP yang sedang dipakai.
const FRONTEND_URL = [
  ...new Set(
    [
      ...(process.env.FRONTEND_URL || "")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
      "http://localhost:5173",
      "http://10.143.139.233:5173",
    ],
  ),
];

app.use(cors({ origin: FRONTEND_URL, credentials: true }));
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

app.use(errorHandler); // harus paling bawah, setelah semua route

const PORT = process.env.PORT;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`Server berjalan di http://localhost:${PORT}`),
);
