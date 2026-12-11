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

publicRouter.get("/catatan-reservasi", getCatatanReservasi);
publicRouter.get("/", getAll);
publicRouter.get("/:id/ketersediaan", getKetersediaan);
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
