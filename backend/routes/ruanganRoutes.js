import { Router } from "express";
import { authRequired, adminOnly } from "../middleware/authMiddleware.js";
import {
  uploadFoto as uploadFotoMiddleware,
  uploadFotoRuangan,
} from "../middleware/uploadFoto.js";
import {
  getOpsi,
  getCatatanReservasi,
  getKetersediaan,
  getAll,
  getById,
  create,
  update,
  updateStatus,
  remove,
  uploadFoto,
} from "../controllers/ruanganController.js";

const router = Router();
const publicRouter = Router();

// Daftar/detail ruangan tetap publik untuk Beranda, Ruangan, dan Detail
// Ruangan. Ketersediaan & catatan reservasi hanya dipakai halaman booking
// (wajib login), jadi keduanya dikunci.
publicRouter.get("/catatan-reservasi", authRequired, getCatatanReservasi);
publicRouter.get("/", getAll);
publicRouter.get("/:id/ketersediaan", authRequired, getKetersediaan);
publicRouter.get("/:id", getById);

router.use(authRequired, adminOnly);

router.get("/opsi", getOpsi);
router.get("/", getAll);
router.post("/", uploadFotoRuangan, create);
router.post("/upload-foto", uploadFotoMiddleware, uploadFoto);
router.get("/:id", getById);
router.put("/:id", uploadFotoRuangan, update);
router.patch("/:id/status", updateStatus);
router.delete("/:id", remove);

export { publicRouter as publicRuanganRouter };
export default router;
