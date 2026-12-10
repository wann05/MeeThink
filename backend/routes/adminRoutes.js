import { Router } from "express";
import { authRequired, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/ping", authRequired, adminOnly, (req, res) => {
  res.json({
    message: "Akses admin berhasil",
    user: {
      id: req.user.sub,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

export default router;
