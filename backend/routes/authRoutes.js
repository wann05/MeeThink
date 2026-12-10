import { Router } from "express";
import {
  register,
  sendOtp,
  verifyOtp,
  googleLogin,
  loginUser,
  refresh,
  logout,
  me,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../controllers/authController.js";
import { authRequired } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/google", googleLogin);

router.post("/login", loginUser);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authRequired, me);

router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;
