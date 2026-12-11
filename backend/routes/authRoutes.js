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
  updateProfile,
  changePassword,
  requestEmailChange,
  confirmEmailChange,
  deleteAccount,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from "../controllers/authController.js";
import { authRequired } from "../middleware/authMiddleware.js";
import { uploadFoto } from "../middleware/uploadFoto.js";

const router = Router();

router.post("/register", register);
router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);
router.post("/google", googleLogin);

router.post("/login", loginUser);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authRequired, me);
router.put("/profile", authRequired, uploadFoto, updateProfile);
router.post("/change-password", authRequired, changePassword);
router.post("/request-email-change", authRequired, requestEmailChange);
router.post("/confirm-email-change", authRequired, confirmEmailChange);
router.delete("/account", authRequired, deleteAccount);

router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password", resetPassword);

export default router;
