import { Router } from "express";
import { authRequired, adminOnly } from "../middleware/authMiddleware.js";
import { uploadFoto } from "../middleware/uploadFoto.js";
import {
  getAll,
  getAllPublic,
  getById,
  create,
  update,
  remove,
} from "../controllers/menuController.js";

const router = Router();
const publicRouter = Router();

publicRouter.get("/", authRequired, getAllPublic);

router.use(authRequired, adminOnly);

router.get("/", getAll);
router.post("/", uploadFoto, create);
router.get("/:id", getById);
router.put("/:id", uploadFoto, update);
router.delete("/:id", remove);

export { publicRouter as publicMenuRouter };
export default router;
