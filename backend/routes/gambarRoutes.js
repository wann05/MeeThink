import { Router } from "express";
import { getGambar } from "../controllers/gambarController.js";

const router = Router();

// Publik (tanpa login): gambar memang ditampilkan di halaman publik.
// Akses tetap dibatasi ke fileId yang terdaftar di database.
router.get("/:fileId", getGambar);

export default router;
