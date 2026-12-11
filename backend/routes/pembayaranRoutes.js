import { Router } from "express";
import { authRequired, adminOnly } from "../middleware/authMiddleware.js";
import {
  getMetodePembayaran,
  createBooking,
  getMyBookings,
  getBooking,
  getAdminBookings,
  getAdminTransaksi,
  getAdminDashboard,
  getAdminMeefoodOrders,
  createMeefoodOrder,
  createMyMeefoodOrder,
  getMyMeefoodOrders,
  getMyTransaksi,
  confirmCashMeefoodOrder,
  checkInBookingAdmin,
  createCharge,
  getStatusPembayaran,
  cancelPembayaran,
  webhookPembayaran,
} from "../controllers/pembayaranController.js";

const router = Router();
const reservasiRouter = Router();
const adminBookingRouter = Router();
const adminTransaksiRouter = Router();
const adminMeefoodRouter = Router();
const adminDashboardRouter = Router();
const meefoodRouter = Router();
const transaksiRouter = Router();

router.post("/webhook", webhookPembayaran);
router.get("/metode", getMetodePembayaran);

router.use(authRequired);
router.post("/charge", createCharge);
router.post("/:midtransOrderId/cancel", cancelPembayaran);
router.get("/:midtransOrderId/status", getStatusPembayaran);

reservasiRouter.use(authRequired);
reservasiRouter.post("/", createBooking);
reservasiRouter.get("/", getMyBookings);
reservasiRouter.get("/:id", getBooking);

adminBookingRouter.use(authRequired, adminOnly);
adminBookingRouter.get("/", getAdminBookings);
adminBookingRouter.post("/check-in", checkInBookingAdmin);

adminTransaksiRouter.use(authRequired, adminOnly);
adminTransaksiRouter.get("/", getAdminTransaksi);

adminMeefoodRouter.use(authRequired, adminOnly);
adminMeefoodRouter.get("/orders", getAdminMeefoodOrders);
adminMeefoodRouter.post("/orders", createMeefoodOrder);
adminMeefoodRouter.post("/orders/:id/confirm-cash", confirmCashMeefoodOrder);

adminDashboardRouter.use(authRequired, adminOnly);
adminDashboardRouter.get("/", getAdminDashboard);

meefoodRouter.use(authRequired);
meefoodRouter.get("/orders", getMyMeefoodOrders);
meefoodRouter.post("/orders", createMyMeefoodOrder);

transaksiRouter.use(authRequired);
transaksiRouter.get("/saya", getMyTransaksi);

export { reservasiRouter, adminBookingRouter, adminTransaksiRouter, adminMeefoodRouter, adminDashboardRouter, meefoodRouter, transaksiRouter };
export default router;
