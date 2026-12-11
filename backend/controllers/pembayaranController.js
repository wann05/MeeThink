import {
  ambilBookingMilik,
  ambilBookingMilikSaya,
  ambilDashboardAdmin,
  ambilMetodePembayaranAktif,
  ambilPesananMeefoodMilik,
  ambilSemuaBookingAdmin,
  ambilSemuaPesananMeefoodAdmin,
  ambilSemuaTransaksiAdmin,
  ambilStatusPembayaran,
  ambilTransaksiMilikSaya,
  batalkanPembayaran,
  buatBookingPending,
  buatChargePembayaran,
  buatPesananMeefood,
  buatPesananMeefoodUser,
  checkInBooking,
  konfirmasiPembayaranTunaiMeefood,
  tanganiWebhookPembayaran,
} from "../services/pembayaranService.js";

function penggunaDariRequest(req) {
  return {
    userId: req.user?.sub,
    role: req.user?.role,
  };
}

export async function getMetodePembayaran(req, res, next) {
  try {
    const data = await ambilMetodePembayaranAktif();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createBooking(req, res, next) {
  try {
    const data = await buatBookingPending(penggunaDariRequest(req), req.body ?? {});
    res.status(201).json({
      message: "Booking berhasil disimpan",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getBooking(req, res, next) {
  try {
    const data = await ambilBookingMilik(penggunaDariRequest(req), req.params.id);
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    const data = await ambilBookingMilikSaya(penggunaDariRequest(req));
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getAdminDashboard(req, res, next) {
  try {
    const data = await ambilDashboardAdmin();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getAdminBookings(req, res, next) {
  try {
    const data = await ambilSemuaBookingAdmin();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function checkInBookingAdmin(req, res, next) {
  try {
    const data = await checkInBooking(penggunaDariRequest(req), req.body ?? {});
    res.status(200).json({
      message: "Check-in berhasil",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdminTransaksi(req, res, next) {
  try {
    const data = await ambilSemuaTransaksiAdmin();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getAdminMeefoodOrders(req, res, next) {
  try {
    const data = await ambilSemuaPesananMeefoodAdmin();
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createMeefoodOrder(req, res, next) {
  try {
    const data = await buatPesananMeefood(penggunaDariRequest(req), req.body ?? {});
    res.status(201).json({
      message: "Pesanan Mee Food berhasil dibuat",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function confirmCashMeefoodOrder(req, res, next) {
  try {
    const data = await konfirmasiPembayaranTunaiMeefood(
      penggunaDariRequest(req),
      req.params.id,
    );
    res.status(200).json({
      message: "Pembayaran tunai berhasil dikonfirmasi",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyMeefoodOrders(req, res, next) {
  try {
    const data = await ambilPesananMeefoodMilik(penggunaDariRequest(req));
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createMyMeefoodOrder(req, res, next) {
  try {
    const data = await buatPesananMeefoodUser(penggunaDariRequest(req), req.body ?? {});
    res.status(201).json({
      message: "Pesanan Mee Food berhasil dibuat",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getMyTransaksi(req, res, next) {
  try {
    const data = await ambilTransaksiMilikSaya(penggunaDariRequest(req));
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function createCharge(req, res, next) {
  try {
    const data = await buatChargePembayaran(penggunaDariRequest(req), req.body ?? {});
    res.status(201).json({
      message: "Transaksi pembayaran berhasil dibuat",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function getStatusPembayaran(req, res, next) {
  try {
    const data = await ambilStatusPembayaran(
      penggunaDariRequest(req),
      req.params.midtransOrderId,
    );
    res.status(200).json({ data });
  } catch (err) {
    next(err);
  }
}

export async function cancelPembayaran(req, res, next) {
  try {
    const data = await batalkanPembayaran(
      penggunaDariRequest(req),
      req.params.midtransOrderId,
    );
    res.status(200).json({
      message: data.cancelled ? "Transaksi pembayaran dibatalkan" : "Pembayaran sudah berhasil",
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function webhookPembayaran(req, res, next) {
  try {
    const data = await tanganiWebhookPembayaran(req.body ?? {});
    res.status(200).json({ message: "Notifikasi pembayaran diterima", data });
  } catch (err) {
    next(err);
  }
}
