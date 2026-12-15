import pool from "../config/database.js";
import AppError from "../utils/AppError.js";
import * as Pembayaran from "../models/pembayaranModel.js";
import * as Ruangan from "../models/ruanganModel.js";
import {
  MIDTRANS_CHANNELS,
  ambilStatusMidtrans,
  channelAktifDariEnv,
  chargeMidtrans,
  expireMidtransTransaction,
  ekstrakInstruksiPembayaran,
  mapStatusMidtrans,
  pastikanMidtransSiap,
  refundMidtransTransaction,
  verifikasiSignatureMidtrans,
} from "../utils/midtrans.js";

const EXPIRY_MINUTES = 15;
// Pesanan MeeFood non-tunai (QRIS) hanya berlaku 10 menit untuk dibayar;
// lewat itu pesanan kedaluwarsa. Cash tidak punya batas waktu.
const MEEFOOD_EXPIRY_MINUTES = 10;
const ID_PATTERN = /^\d+$/;
const KODE_UNIT_PATTERN = /^[A-Z0-9-]+$/;

function normalisasiId(value, label) {
  const teks = String(value ?? "").trim();
  if (!ID_PATTERN.test(teks) || Number(teks) <= 0) {
    throw new AppError(`${label} tidak valid`, 400, "VALIDATION_ERROR");
  }
  return teks;
}

function normalisasiChannel(value) {
  const channel = String(value ?? "").trim().toLowerCase();
  if (!MIDTRANS_CHANNELS[channel]) {
    throw new AppError("Metode pembayaran tidak valid", 400, "VALIDATION_ERROR");
  }
  if (!channelAktifDariEnv().includes(channel)) {
    throw new AppError(
      "Metode pembayaran belum aktif",
      400,
      "PAYMENT_METHOD_INACTIVE",
    );
  }
  return channel;
}

function normalisasiNomorUnit(value) {
  const nomorUnit = String(value ?? "").trim().toUpperCase();
  if (!KODE_UNIT_PATTERN.test(nomorUnit)) {
    throw new AppError("Kode unit tidak valid", 400, "VALIDATION_ERROR");
  }
  return nomorUnit;
}

function parseWaktuReservasi(payload) {
  const date = String(payload?.date ?? payload?.tanggal ?? "").slice(0, 10);
  const startTime = String(payload?.startTime ?? payload?.start_time ?? "").trim();
  const endTime = String(payload?.endTime ?? payload?.end_time ?? "").trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError("Tanggal reservasi tidak valid", 400, "VALIDATION_ERROR");
  }
  if (!/^([01]\d|2[0-3]):00$/.test(startTime) || !/^([01]\d|2[0-3]):00$/.test(endTime)) {
    throw new AppError("Jam reservasi tidak valid", 400, "VALIDATION_ERROR");
  }

  const startAt = new Date(`${date}T${startTime}:00+07:00`);
  const endAt = new Date(`${date}T${endTime}:00+07:00`);
  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
    throw new AppError("Waktu reservasi tidak valid", 400, "VALIDATION_ERROR");
  }
  if (endAt <= startAt) {
    throw new AppError(
      "Jam selesai harus lebih besar dari jam mulai",
      400,
      "VALIDATION_ERROR",
    );
  }

  const durationHours = Math.round((endAt.getTime() - startAt.getTime()) / 3600000);
  if (!Number.isInteger(durationHours) || durationHours < 1) {
    throw new AppError("Durasi reservasi tidak valid", 400, "VALIDATION_ERROR");
  }

  return { startAt, endAt, durationHours, isPast: startAt <= new Date() };
}

// Kode dibuat pendek: total 10 karakter, contoh "BK-4829105" / "TR-4829105".
// 7 digitnya dari 5 digit terakhir timestamp (ms) + 2 digit counter proses,
// jadi kode dari panggilan berurutan tidak bentrok walau dalam milidetik sama.
let counterKode = 0;

function buatKode(prefix) {
  counterKode = (counterKode + 1) % 100;
  const unik = String((Date.now() % 100000) * 100 + counterKode).padStart(7, "0");
  return `${prefix}-${unik}`;
}

function formatBooking(booking) {
  if (!booking) return null;
  return {
    id: String(booking.id),
    bookingCode: booking.booking_code,
    ruanganId: booking.ruangan_id ? String(booking.ruangan_id) : null,
    nomorUnit: booking.nomor_unit || "",
    startAt: booking.start_at,
    endAt: booking.end_at,
    ticketStatus: booking.ticket_status,
    status: booking.ticket_status,
    issuedAt: booking.issued_at || null,
    createdAt: booking.created_at || null,
  };
}

async function orderIdBerikutnya(transaksi) {
  const base = String(transaksi.transaction_code);
  let candidate = String(transaksi.midtrans_order_id || base);

  if (candidate === base) {
    candidate = `${base}-A2`;
  } else {
    const match = candidate.match(/^(.*)-A(\d+)$/);
    candidate = match ? `${match[1]}-A${Number(match[2]) + 1}` : `${candidate}-A2`;
  }

  for (;;) {
    const existing = await Pembayaran.findTransaksiByMidtransOrderId(candidate);
    if (!existing || String(existing.id) === String(transaksi.id)) return candidate;
    const match = candidate.match(/^(.*)-A(\d+)$/);
    candidate = match ? `${match[1]}-A${Number(match[2]) + 1}` : `${candidate}-A2`;
  }
}

function formatResponsPembayaran({ transaksi, room, unitCode, instructions }) {
  const grossAmount = Number(transaksi.amount);
  return {
    bookingId: transaksi.booking_id ? String(transaksi.booking_id) : null,
    transaksiId: transaksi.id ? String(transaksi.id) : null,
    transactionCode: transaksi.transaction_code,
    midtransOrderId: transaksi.midtrans_order_id,
    midtransTransactionId: transaksi.midtrans_transaction_id || "",
    channel: transaksi.payment_channel || "",
    paymentType: transaksi.payment_type || instructions?.paymentType || "",
    grossAmount,
    amount: grossAmount,
    paymentStatus: transaksi.payment_status,
    expiresAt: transaksi.expires_at,
    vaNumber: instructions?.vaNumber || "",
    paymentCode: instructions?.paymentCode || "",
    qrUrl: instructions?.qrUrl || "",
    qrString: instructions?.qrString || "",
    deeplink: instructions?.deeplink || "",
    redirectUrl: instructions?.redirectUrl || "",
    actions: instructions?.actions || [],
    room: room
      ? {
          id: String(room.id),
          nama: room.name,
          harga: Number(room.price_per_hour),
          priceUnit: "/jam",
        }
      : null,
    unitCode: unitCode || "",
    nomorUnit: unitCode || "",
    ticketActive: transaksi.payment_status === "berhasil",
  };
}

function instruksiDariTransaksi(transaksi) {
  return transaksi.payment_payload?.instructions || {
    vaNumber: "",
    paymentCode: "",
    qrUrl: "",
    qrString: transaksi.qris_payload || "",
    deeplink: "",
    redirectUrl: "",
    actions: [],
    paymentType: transaksi.payment_type || "",
  };
}

async function hapusBookingTransaksi(bookingId) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await Pembayaran.hapusBookingTransaksi(bookingId, client);
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function batalkanBookingLama(bookingId, user) {
  const booking = await Pembayaran.findBookingById(bookingId);
  if (!booking) return false;
  if (String(booking.user_id) !== String(user?.userId ?? user?.sub) && user?.role !== "admin") {
    return false;
  }

  const transaksi = await Pembayaran.findTransaksiByBookingId(bookingId);
  if (transaksi?.payment_status === "berhasil") return false;

  if (transaksi?.midtrans_order_id) {
    try {
      await expireMidtransTransaction(transaksi.midtrans_order_id);
    } catch {
      // Best effort: data lokal tetap dibersihkan agar tidak menggantung.
    }
  }

  await hapusBookingTransaksi(bookingId);
  return true;
}

export async function batalkanPembayaran(user, midtransOrderId) {
  const transaksi = await Pembayaran.findTransaksiByMidtransOrderId(midtransOrderId);
  if (!transaksi) {
    throw new AppError("Transaksi tidak ditemukan", 404, "NOT_FOUND");
  }
  if (String(transaksi.user_id) !== String(user?.userId ?? user?.sub) && user?.role !== "admin") {
    throw new AppError("Akses ditolak", 403, "FORBIDDEN");
  }

  let transaksiTerbaru = transaksi;
  if (transaksi.payment_status !== "berhasil") {
    try {
      const statusMidtrans = await ambilStatusMidtrans(midtransOrderId);
      validasiNominalNotifikasi(transaksi, statusMidtrans);
      transaksiTerbaru = await sinkronkanStatusTransaksi(transaksi, statusMidtrans);
    } catch {
      // Jika status Midtrans tidak bisa diambil, lanjutkan pembatalan lokal.
    }
  }

  if (transaksiTerbaru.payment_status === "berhasil") {
    return {
      cancelled: false,
      deleted: false,
      midtransOrderId: transaksiTerbaru.midtrans_order_id,
      paymentStatus: transaksiTerbaru.payment_status,
      bookingId: transaksiTerbaru.booking_id ? String(transaksiTerbaru.booking_id) : null,
      ticketActive: true,
    };
  }

  try {
    await expireMidtransTransaction(midtransOrderId);
  } catch {
    // Best effort: transaksi lokal tetap dihapus agar tidak menggantung.
  }

  await hapusBookingTransaksi(transaksiTerbaru.booking_id);
  return {
    cancelled: true,
    deleted: true,
    midtransOrderId,
    paymentStatus: "dibatalkan",
    bookingId: transaksiTerbaru.booking_id ? String(transaksiTerbaru.booking_id) : null,
    ticketActive: false,
  };
}

export async function ambilMetodePembayaranAktif() {
  try {
    pastikanMidtransSiap();
  } catch {
    return [];
  }

  const channels = channelAktifDariEnv();
  const names = channels.map((channel) => MIDTRANS_CHANNELS[channel].metodeName);
  const rows = await Pembayaran.findMetodeAktifByNames(names);
  const byName = new Map(rows.map((row) => [row.name, row]));

  return channels
    .map((channel) => {
      const config = MIDTRANS_CHANNELS[channel];
      const metode = byName.get(config.metodeName);
      if (!metode?.is_active) return null;
      return {
        id: channel,
        name: config.name,
        metodeName: config.metodeName,
        type: config.type,
        paymentType: config.paymentType,
        metodePembayaranId: String(metode.id),
      };
    })
    .filter(Boolean);
}

export async function buatBookingPending(user, payload) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const ruanganId = normalisasiId(
    payload?.ruanganId ?? payload?.roomId ?? payload?.room_id,
    "Ruangan",
  );
  const nomorUnit = normalisasiNomorUnit(
    payload?.nomorUnit ?? payload?.unitCode ?? payload?.selectedSeat ?? payload?.seat,
  );
  const { startAt, endAt, isPast } = parseWaktuReservasi(payload);

  if (isPast) {
    throw new AppError("Waktu reservasi sudah lewat", 410, "RESERVATION_TIME_PASSED");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const room = await Pembayaran.findRuanganForBooking(ruanganId, client);
    if (!room) {
      throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
    }

    const duplicate = await Pembayaran.findPendingBookingDuplicate(
      { userId, ruanganId, nomorUnit, startAt, endAt },
      client,
    );
    if (duplicate) {
      await client.query("COMMIT");
      return formatBooking(duplicate);
    }

    const conflict = await Pembayaran.hasSuccessfulConflictingBooking(
      { ruanganId, nomorUnit, startAt, endAt },
      client,
    );
    if (conflict) {
      throw new AppError(
        "Unit sudah dibooking pada waktu tersebut",
        409,
        "UNIT_BOOKED",
      );
    }

    const booking = await Pembayaran.createBooking(
      {
        bookingCode: buatKode("BK"),
        userId,
        ruanganId,
        nomorUnit,
        startAt,
        endAt,
      },
      client,
    );

    await client.query("COMMIT");
    return formatBooking(booking);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function ambilBookingMilik(user, bookingIdInput) {
  const bookingId = normalisasiId(bookingIdInput, "Booking");
  const booking = await Pembayaran.findBookingById(bookingId);
  if (!booking) {
    throw new AppError("Booking tidak ditemukan", 404, "NOT_FOUND");
  }
  if (String(booking.user_id) !== String(user?.userId ?? user?.sub) && user?.role !== "admin") {
    throw new AppError("Akses ditolak", 403, "FORBIDDEN");
  }

  const room = booking.ruangan_id
    ? await Ruangan.findRuanganById(booking.ruangan_id)
    : null;
  const transaksi = await Pembayaran.findTransaksiByBookingId(bookingId);

  return {
    ...formatBooking(booking),
    qrToken: booking.qr_token || null,
    room,
    paymentStatus: transaksi?.payment_status || null,
    paymentChannel: transaksi?.payment_channel || null,
    paymentType: transaksi?.payment_type || null,
    transactionCode: transaksi?.transaction_code || null,
    grossAmount: transaksi ? Number(transaksi.amount) : null,
    expiresAt: transaksi?.expires_at || null,
    midtransOrderId: transaksi?.midtrans_order_id || null,
  };
}

function labelStatusPembayaranAdmin(status) {
  const labels = {
    berhasil: "Lunas",
    menunggu_pembayaran: "Menunggu",
    gagal: "Gagal",
    dibatalkan: "Dibatalkan",
    kadaluwarsa: "Kedaluwarsa",
  };
  return labels[String(status ?? "")] || status || "-";
}

function labelMetodePembayaranAdmin(row) {
  const channel = MIDTRANS_CHANNELS[String(row?.payment_channel ?? "").toLowerCase()];
  if (channel) return channel.name;
  if (row?.payment_type === "bank_transfer") return "Transfer Bank";
  if (row?.payment_type === "qris") return "QRIS";
  if (row?.payment_type) return row.payment_type;
  return "-";
}

function formatAdminBooking(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    bookingCode: row.booking_code,
    nama: row.user_name || "",
    email: row.user_email || "",
    ruangan:
      row.room_name && row.nomor_unit
        ? `${row.room_name} ${row.nomor_unit}`
        : row.room_name || row.nomor_unit || "-",
    ruanganNama: row.room_name || "",
    nomorUnit: row.nomor_unit || "",
    kategori: row.jenis_name || row.category_name || "-",
    mulai: row.start_at,
    selesai: row.end_at,
    total: row.amount != null ? Number(row.amount) : 0,
    metodePembayaran: labelMetodePembayaranAdmin(row),
    statusPembayaran: labelStatusPembayaranAdmin(row.payment_status),
    paymentStatus: row.payment_status || null,
    ticketStatus: row.ticket_status,
    status: row.ticket_status,
    checkInAt: row.checked_in_at || null,
    checkedInBy: row.checked_in_by ? String(row.checked_in_by) : null,
    checkinVia: row.checkin_via || null,
  };
}

function formatWaktuJakarta(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(new Date(value));
}

function formatDurasiTransaksi(startAt, endAt) {
  if (!startAt || !endAt) return "-";
  const diffMinutes = Math.round((new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000);
  if (!Number.isFinite(diffMinutes) || diffMinutes <= 0) return "-";
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  if (!hours) return `${minutes} menit`;
  if (!minutes) return `${hours} jam`;
  return `${hours} jam ${minutes} menit`;
}

function labelMetodeTransaksiAdmin(row) {
  const channel = MIDTRANS_CHANNELS[String(row?.payment_channel ?? "").toLowerCase()];
  if (channel) return channel.name;
  if (row?.metode_name) return row.metode_name;
  if (row?.payment_type === "bank_transfer") return "Transfer Bank";
  if (row?.payment_type === "qris") return "QRIS";
  return row?.payment_type || "-";
}

function labelStatusTransaksiAdmin(status) {
  const labels = {
    berhasil: "Berhasil",
    menunggu_pembayaran: "Menunggu Pembayaran",
    gagal: "Gagal",
    dibatalkan: "Dibatalkan",
    kadaluwarsa: "Kadaluwarsa",
  };
  return labels[String(status ?? "")] || status || "-";
}

function formatAdminTransaksi(row) {
  const isBooking = row.type === "booking";
  const total = row.amount != null ? Number(row.amount) : 0;

  return {
    id: row.transaction_code,
    transaksiDbId: String(row.id),
    tanggal: row.created_at,
    jenis: isBooking ? "Booking Ruangan" : "Mee Food",
    nama: row.user_name || row.meefood_customer_name || "-",
    email: row.user_email || "-",
    metode: labelMetodeTransaksiAdmin(row),
    status: labelStatusTransaksiAdmin(row.payment_status),
    paymentStatus: row.payment_status,
    total,
    kodeSumber: isBooking ? row.booking_code : row.meefood_order_code,
    booking: isBooking
      ? {
          kode: row.booking_code || "-",
          ruangan:
            row.room_name && row.nomor_unit
              ? `${row.room_name} ${row.nomor_unit}`
              : row.room_name || row.nomor_unit || "-",
          tanggalPenggunaan: row.booking_start_at,
          mulai: formatWaktuJakarta(row.booking_start_at),
          selesai: formatWaktuJakarta(row.booking_end_at),
          durasi: formatDurasiTransaksi(row.booking_start_at, row.booking_end_at),
        }
      : undefined,
    pesanan: !isBooking
      ? {
          kode: row.meefood_order_code || "-",
          meja: row.meefood_unit_code || (row.meefood_unit_id ? String(row.meefood_unit_id) : "-"),
          items: (row.meefood_items || []).map((item) => ({
            nama: item.nama || "-",
            jumlah: Number(item.jumlah) || 0,
            harga: Number(item.harga) || 0,
          })),
        }
      : undefined,
  };
}

export async function ambilSemuaTransaksiAdmin() {
  const rows = await Pembayaran.findAllTransaksiForAdmin();
  await kedaluwarsakanTransaksiMeefood(rows);
  return rows.map(formatAdminTransaksi);
}

function labelStatusMeefood(status) {
  const labels = {
    berhasil: "Selesai",
    menunggu_pembayaran: "Menunggu Pembayaran",
    gagal: "Gagal",
    dibatalkan: "Dibatalkan",
    kadaluwarsa: "Kedaluwarsa",
  };
  return labels[String(status ?? "")] || status || "-";
}

function formatAdminMeefoodTransaksi(row) {
  if (!row) return null;
  const instructions = instruksiDariTransaksi(row);
  return {
    id: row.meefood_order_code || row.transaction_code,
    pesananId: row.meefood_order_id ? String(row.meefood_order_id) : null,
    transaksiId: String(row.id),
    transactionCode: row.transaction_code,
    midtransOrderId: row.midtrans_order_id || null,
    namaPemesan: row.meefood_customer_name || row.user_name || "-",
    email: row.user_email || "-",
    meja: row.meefood_meja || row.meefood_unit_code || "-",
    items: (row.meefood_items || []).map((item) => ({
      nama: item.nama || "-",
      jumlah: Number(item.jumlah) || 0,
      harga: Number(item.harga) || 0,
    })),
    total: row.amount != null ? Number(row.amount) : 0,
    metodePembayaran: labelMetodeTransaksiAdmin(row),
    status: labelStatusMeefood(row.payment_status),
    paymentStatus: row.payment_status,
    createdAt: row.created_at,
    expiresAt: row.expires_at || null,
    qrUrl: instructions.qrUrl || "",
    qrString: instructions.qrString || row.qris_payload || "",
    deeplink: instructions.deeplink || "",
    redirectUrl: instructions.redirectUrl || "",
    actions: instructions.actions || [],
  };
}

// Pesanan MeeFood non-tunai yang melewati expires_at tanpa dibayar
// ditandai kadaluwarsa secara lokal (tanpa menunggu notifikasi Midtrans
// yang bisa saja terlewat). Baris diubah langsung agar hasil format
// pada pemanggil ikut benar tanpa query ulang. Cash tidak pernah
// kedaluwarsa (expires_at selalu null).
async function kedaluwarsakanTransaksiMeefoodJikaLewatBatas(row) {
  if (!row || row.type !== "meefood") return false;
  if (row.payment_status !== "menunggu_pembayaran") return false;
  if (row.payment_channel === "cash" || row.payment_type === "cash") return false;
  if (!row.expires_at) return false;
  if (new Date(row.expires_at).getTime() > Date.now()) return false;

  await Pembayaran.updateTransaksiStatus(row.id, {
    paymentStatus: "kadaluwarsa",
    notificationPayload: {
      system_expired: true,
      expires_at: row.expires_at,
      kedaluwarsa_pada: new Date().toISOString(),
    },
  });
  row.payment_status = "kadaluwarsa";
  return true;
}

async function kedaluwarsakanTransaksiMeefood(rows) {
  for (const row of rows ?? []) {
    await kedaluwarsakanTransaksiMeefoodJikaLewatBatas(row).catch((err) => {
      console.error(
        "Gagal kedaluwarsakan transaksi MeeFood:",
        row?.id,
        err.message,
      );
    });
  }
}

export async function ambilSemuaPesananMeefoodAdmin() {
  const rows = await Pembayaran.findMeefoodTransaksiForAdmin();
  await kedaluwarsakanTransaksiMeefood(rows);
  return rows.map(formatAdminMeefoodTransaksi);
}

async function validasiItemMeefood(itemRaw) {
  if (!Array.isArray(itemRaw) || !itemRaw.length) {
    throw new AppError("Minimal satu menu harus dipilih", 400, "VALIDATION_ERROR");
  }

  const merged = new Map();
  for (const item of itemRaw) {
    const menuId = normalisasiId(item?.menuId ?? item?.id ?? item?.menu_item_id, "Menu");
    const qty = Number(item?.jumlah ?? item?.qty ?? item?.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      throw new AppError("Jumlah menu tidak valid", 400, "VALIDATION_ERROR");
    }
    merged.set(menuId, (merged.get(menuId) || 0) + qty);
  }

  const menus = await Pembayaran.findMenusByIds([...merged.keys()]);
  const menuById = new Map(menus.map((menu) => [String(menu.id), menu]));
  const validatedItems = [];
  let total = 0;

  for (const [menuId, qty] of merged.entries()) {
    const menu = menuById.get(menuId);
    if (!menu || menu.status !== "tersedia") {
      throw new AppError(`Menu tidak tersedia: ${menuId}`, 400, "VALIDATION_ERROR");
    }
    const harga = Math.round(Number(menu.price));
    if (!Number.isFinite(harga) || harga < 0) {
      throw new AppError("Harga menu tidak valid", 500, "PRICE_INVALID");
    }
    validatedItems.push({ menuId, nama: menu.name, harga, jumlah: qty });
    total += harga * qty;
  }

  return { validatedItems, total };
}

async function chargePesananMeefoodQris({
  transaksiId,
  transactionCode,
  total,
  validatedItems,
  customerDetails,
  metodeId,
  expiresAt,
}) {
  let response;
  try {
    response = await chargeMidtrans({
      channel: "qris",
      orderId: transactionCode,
      grossAmount: total,
      itemDetails: validatedItems.map((item) => ({
        id: item.menuId,
        name: item.nama,
        price: item.harga,
        quantity: item.jumlah,
      })),
      customerDetails,
      expiryMinutes: MEEFOOD_EXPIRY_MINUTES,
    });
  } catch (err) {
    await Pembayaran.updateTransaksiAfterChargeFailure(transaksiId, {
      charge_error: err.message,
      at: new Date().toISOString(),
    }).catch(() => {});
    throw err;
  }

  const instructions = ekstrakInstruksiPembayaran(response, "qris");
  const updated = await Pembayaran.updateTransaksiCharge(transaksiId, {
    paymentMethodId: metodeId,
    amount: total,
    expiresAt,
    midtransOrderId: transactionCode,
    midtransTransactionId: response.transaction_id || "",
    paymentType: instructions.paymentType,
    paymentChannel: "qris",
    paymentPayload: { response, instructions },
    qrisPayload: instructions.qrString || instructions.qrUrl || "",
  });

  return { updated, instructions };
}

export async function buatPesananMeefood(user, payload) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const namaPemesan = String(
    payload?.namaPemesan ?? payload?.customerName ?? payload?.nama ?? "",
  ).trim();
  const meja = String(payload?.meja ?? payload?.nomorMeja ?? "").trim();
  const metodeRaw = String(
    payload?.metodePembayaran ?? payload?.metode ?? "",
  )
    .trim()
    .toLowerCase();
  const isQris = metodeRaw === "qris";
  const isCash = metodeRaw.includes("kasir") || metodeRaw === "cash";

  if (!namaPemesan) {
    throw new AppError("Nama pemesan wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (namaPemesan.length > 150) {
    throw new AppError("Nama pemesan maksimal 150 karakter", 400, "VALIDATION_ERROR");
  }
  if (!meja) {
    throw new AppError("Nomor meja/ruangan wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (meja.length > 100) {
    throw new AppError("Nomor meja/ruangan maksimal 100 karakter", 400, "VALIDATION_ERROR");
  }
  if (!isQris && !isCash) {
    throw new AppError("Metode pembayaran tidak valid", 400, "VALIDATION_ERROR");
  }
  if (isQris) pastikanMidtransSiap();

  const metodeName = isQris ? "QRIS" : "Bayar di Kasir";
  const metode = await Pembayaran.findMetodeByName(metodeName);
  if (!metode?.is_active) {
    throw new AppError("Metode pembayaran belum aktif", 400, "PAYMENT_METHOD_INACTIVE");
  }

  const itemRaw = Array.isArray(payload?.items) ? payload.items : [];
  const { validatedItems, total } = await validasiItemMeefood(itemRaw);

  const orderCode = buatKode("MF");
  const transactionCode = buatKode("TR");
  const expiresAt = isQris
    ? new Date(Date.now() + MEEFOOD_EXPIRY_MINUTES * 60000)
    : null;

  let created;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Order admin tidak wajib tiket aktif: admin membuat pesanan untuk
    // user yang sudah berada di ruangan. Booking aktif hanya ditautkan
    // bila nomor unit yang diinput cocok dengan booking yang sedang check-in.
    const bookingAktif = await Pembayaran.findActiveCheckedInBookingByNomorUnit(
      meja.toUpperCase(),
      client,
    );

    const pesanan = await Pembayaran.createPesananMeefood(
      {
        orderCode,
        bookingId: bookingAktif?.id || null,
        meja,
        customerName: namaPemesan,
        createdBy: userId,
      },
      client,
    );

    for (const item of validatedItems) {
      await Pembayaran.createItemPesananMeefood(
        {
          orderId: pesanan.id,
          menuItemId: item.menuId,
          qty: item.jumlah,
          priceSnapshot: item.harga,
        },
        client,
      );
    }

    const transaksi = await Pembayaran.createTransaksiMeefood(
      {
        transactionCode,
        userId,
        meefoodOrderId: pesanan.id,
        paymentMethodId: metode.id,
        amount: total,
        expiresAt,
        midtransOrderId: transactionCode,
        paymentType: isQris ? "qris" : "cash",
        paymentChannel: isQris ? "qris" : "cash",
        paymentPayload: null,
        qrisPayload: null,
      },
      client,
    );

    await client.query("COMMIT");
    created = { pesanan, transaksi };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const baseResponse = {
    id: orderCode,
    pesananId: String(created.pesanan.id),
    transaksiId: String(created.transaksi.id),
    transactionCode,
    midtransOrderId: transactionCode,
    namaPemesan,
    meja,
    items: validatedItems,
    total,
    metodePembayaran: isQris ? "QRIS" : "Bayar di Kasir",
    status: "Menunggu Pembayaran",
    paymentStatus: "menunggu_pembayaran",
    createdAt: created.pesanan.created_at,
    expiresAt,
    qrUrl: "",
    qrString: "",
    deeplink: "",
    redirectUrl: "",
    actions: [],
  };

  if (!isQris) return baseResponse;

  const userPayment = await Pembayaran.findPenggunaPaymentById(userId);
  if (!userPayment) {
    throw new AppError("Pengguna tidak ditemukan", 404, "NOT_FOUND");
  }

  const { updated, instructions } = await chargePesananMeefoodQris({
    transaksiId: created.transaksi.id,
    transactionCode,
    total,
    validatedItems,
    customerDetails: {
      first_name: namaPemesan,
      email: userPayment.email,
      ...(userPayment.phone ? { phone: userPayment.phone } : {}),
    },
    metodeId: metode.id,
    expiresAt,
  });

  return {
    ...baseResponse,
    transaksiId: String(updated.id),
    midtransOrderId: updated.midtrans_order_id,
    paymentStatus: updated.payment_status,
    expiresAt: updated.expires_at,
    qrUrl: instructions.qrUrl,
    qrString: instructions.qrString,
    deeplink: instructions.deeplink,
    redirectUrl: instructions.redirectUrl,
    actions: instructions.actions,
  };
}

export async function buatPesananMeefoodUser(user, payload) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const bookingId = normalisasiId(
    payload?.bookingId ?? payload?.ticketId ?? payload?.id,
    "Booking",
  );
  const metodeRaw = String(payload?.metodePembayaran ?? payload?.metode ?? "")
    .trim()
    .toLowerCase();
  const isQris = metodeRaw === "qris";
  const isCash = metodeRaw.includes("kasir") || metodeRaw === "cash";

  if (!isQris && !isCash) {
    throw new AppError("Metode pembayaran tidak valid", 400, "VALIDATION_ERROR");
  }
  if (isQris) pastikanMidtransSiap();

  const metodeName = isQris ? "QRIS" : "Bayar di Kasir";
  const metode = await Pembayaran.findMetodeByName(metodeName);
  if (!metode?.is_active) {
    throw new AppError("Metode pembayaran belum aktif", 400, "PAYMENT_METHOD_INACTIVE");
  }

  const { validatedItems, total } = await validasiItemMeefood(payload?.items);

  let created;
  let bookingAktif;
  let userPayment;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const booking = await Pembayaran.findBookingByIdForUpdate(bookingId, client);
    if (!booking) {
      throw new AppError("Booking tidak ditemukan", 404, "NOT_FOUND");
    }
    if (String(booking.user_id) !== String(userId) && user?.role !== "admin") {
      throw new AppError("Akses ditolak", 403, "FORBIDDEN");
    }
    // Tiket yang sudah dibayar boleh dipakai pesan Mee Food sebelum
    // check-in, selama tiketnya belum kedaluwarsa.
    if (
      booking.ticket_status !== "check_in" &&
      booking.ticket_status !== "belum_check_in"
    ) {
      throw new AppError("Tiket belum aktif", 400, "TICKET_NOT_ACTIVE");
    }

    const transaksiBooking = await Pembayaran.findTransaksiByBookingId(bookingId, client);
    if (!transaksiBooking || transaksiBooking.payment_status !== "berhasil") {
      throw new AppError("Pembayaran tiket belum berhasil", 400, "PAYMENT_NOT_PAID");
    }

    const now = new Date();
    if (now >= new Date(booking.end_at)) {
      throw new AppError("Tiket sudah kedaluwarsa", 400, "TICKET_EXPIRED");
    }

    userPayment = await Pembayaran.findPenggunaPaymentById(userId, client);
    if (!userPayment) {
      throw new AppError("Pengguna tidak ditemukan", 404, "NOT_FOUND");
    }

    const orderCode = buatKode("MF");
    const transactionCode = buatKode("TR");
    const expiresAt = isQris
      ? new Date(Date.now() + MEEFOOD_EXPIRY_MINUTES * 60000)
      : null;

    const pesanan = await Pembayaran.createPesananMeefood(
      {
        orderCode,
        bookingId: booking.id,
        meja: booking.nomor_unit,
        customerName: userPayment.name,
        createdBy: userId,
      },
      client,
    );

    for (const item of validatedItems) {
      await Pembayaran.createItemPesananMeefood(
        {
          orderId: pesanan.id,
          menuItemId: item.menuId,
          qty: item.jumlah,
          priceSnapshot: item.harga,
        },
        client,
      );
    }

    const transaksi = await Pembayaran.createTransaksiMeefood(
      {
        transactionCode,
        userId,
        meefoodOrderId: pesanan.id,
        paymentMethodId: metode.id,
        amount: total,
        expiresAt,
        midtransOrderId: transactionCode,
        paymentType: isQris ? "qris" : "cash",
        paymentChannel: isQris ? "qris" : "cash",
        paymentPayload: null,
        qrisPayload: null,
      },
      client,
    );

    await client.query("COMMIT");
    created = { pesanan, transaksi };
    bookingAktif = booking;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const baseResponse = {
    id: created.pesanan.order_code,
    pesananId: String(created.pesanan.id),
    bookingId: String(bookingAktif.id),
    transaksiId: String(created.transaksi.id),
    transactionCode: created.transaksi.transaction_code,
    midtransOrderId: created.transaksi.midtrans_order_id,
    namaPemesan: userPayment.name,
    meja: bookingAktif.nomor_unit,
    items: validatedItems,
    total,
    metodePembayaran: isQris ? "QRIS" : "Bayar di Kasir",
    status: "Menunggu Pembayaran",
    paymentStatus: "menunggu_pembayaran",
    createdAt: created.pesanan.created_at,
    expiresAt: created.transaksi.expires_at,
    qrUrl: "",
    qrString: "",
    deeplink: "",
    redirectUrl: "",
    actions: [],
  };

  if (!isQris) return baseResponse;

  const { updated, instructions } = await chargePesananMeefoodQris({
    transaksiId: created.transaksi.id,
    transactionCode: created.transaksi.transaction_code,
    total,
    validatedItems,
    customerDetails: {
      first_name: userPayment.name,
      email: userPayment.email,
      ...(userPayment.phone ? { phone: userPayment.phone } : {}),
    },
    metodeId: metode.id,
    expiresAt: created.transaksi.expires_at,
  });

  return {
    ...baseResponse,
    transaksiId: String(updated.id),
    midtransOrderId: updated.midtrans_order_id,
    paymentStatus: updated.payment_status,
    expiresAt: updated.expires_at,
    qrUrl: instructions.qrUrl,
    qrString: instructions.qrString,
    deeplink: instructions.deeplink,
    redirectUrl: instructions.redirectUrl,
    actions: instructions.actions,
  };
}

export async function ambilPesananMeefoodMilik(user) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const rows = await Pembayaran.findMeefoodTransaksiByUserId(userId);
  await kedaluwarsakanTransaksiMeefood(rows);
  return rows.map(formatAdminMeefoodTransaksi);
}

export async function ambilTransaksiMilikSaya(user) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const rows = await Pembayaran.findTransaksiByUserId(userId);
  await kedaluwarsakanTransaksiMeefood(rows);
  return rows.map(formatAdminTransaksi);
}

export async function konfirmasiPembayaranTunaiMeefood(user, pesananIdInput) {
  const pesananId = normalisasiId(pesananIdInput, "Pesanan");
  const transaksi = await Pembayaran.findTransaksiByMeefoodOrderId(pesananId);
  if (!transaksi) {
    throw new AppError("Pesanan tidak ditemukan", 404, "NOT_FOUND");
  }
  if (transaksi.payment_channel !== "cash" && transaksi.payment_type !== "cash") {
    throw new AppError(
      "Hanya pembayaran tunai yang dapat dikonfirmasi manual",
      400,
      "VALIDATION_ERROR",
    );
  }
  if (transaksi.payment_status === "berhasil") {
    return {
      pesananId: String(transaksi.meefood_order_id),
      paymentStatus: transaksi.payment_status,
      status: "Selesai",
    };
  }
  if (transaksi.payment_status !== "menunggu_pembayaran") {
    throw new AppError("Status pembayaran tidak dapat dikonfirmasi", 409, "VALIDATION_ERROR");
  }

  const updated = await Pembayaran.confirmTransaksiTunai(
    transaksi.id,
    normalisasiId(user?.userId ?? user?.sub, "Pengguna"),
  );
  return {
    pesananId: String(transaksi.meefood_order_id),
    paymentStatus: updated.payment_status,
    status: "Selesai",
  };
}

function labelStatusBookingDashboard(row) {
  if (row.ticket_status === "pending") return "Pending";
  if (row.ticket_status === "check_in") {
    return row.end_at && new Date(row.end_at) < new Date() ? "Selesai" : "Check-in";
  }
  if (row.ticket_status === "selesai") return "Selesai";
  if (row.ticket_status === "kadaluwarsa") return "Kadaluwarsa";
  if (row.ticket_status === "belum_check_in") {
    return row.end_at && new Date(row.end_at) < new Date() ? "Kadaluwarsa" : "Belum check-in";
  }
  return "Pending";
}

export async function ambilDashboardAdmin() {
  const [bookingRows, transaksiRows, totalPengguna, totalRuangan] = await Promise.all([
    Pembayaran.findAllBookingsForAdmin(),
    Pembayaran.findAllTransaksiForAdmin(),
    Pembayaran.getTotalPenggunaAktif(),
    Pembayaran.getTotalRuanganAktif(),
  ]);

  await kedaluwarsakanTransaksiMeefood(transaksiRows);

  const totalPendapatan = transaksiRows
    .filter((row) => row.payment_status === "berhasil")
    .reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

  return {
    stats: {
      totalBooking: bookingRows.length,
      totalPendapatan,
      totalPengguna,
      totalRuangan,
    },
    recentBookings: bookingRows.slice(0, 4).map((row) => ({
      id: row.booking_code,
      user: row.user_name || "-",
      room:
        row.room_name && row.nomor_unit
          ? `${row.room_name} ${row.nomor_unit}`
          : row.room_name || row.nomor_unit || "-",
      date: row.start_at,
      status: labelStatusBookingDashboard(row),
    })),
    recentTransactions: transaksiRows.slice(0, 4).map((row) => ({
      id: row.transaction_code,
      user: row.user_name || row.meefood_customer_name || "-",
      date: row.created_at,
      total: row.amount != null ? Number(row.amount) : 0,
      status: labelStatusTransaksiAdmin(row.payment_status),
    })),
  };
}

export async function ambilSemuaBookingAdmin() {
  const rows = await Pembayaran.findAllBookingsForAdmin();
  return rows.map(formatAdminBooking);
}

export async function checkInBooking(adminUser, payload) {
  const adminId = normalisasiId(adminUser?.userId ?? adminUser?.sub, "Pengguna");
  const qrToken = String(payload?.qrToken ?? payload?.token ?? "").trim();
  const bookingIdInput = payload?.bookingId || payload?.id || null;
  const viaInput = String(payload?.via ?? payload?.checkinVia ?? "").trim().toLowerCase();
  const checkinVia =
    viaInput === "scan_qr" || viaInput === "manual"
      ? viaInput
      : qrToken
        ? "scan_qr"
        : "manual";

  if (!qrToken && !bookingIdInput) {
    throw new AppError("QR tiket atau booking wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (
    qrToken &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(qrToken)
  ) {
    throw new AppError("QR tiket tidak valid", 400, "VALIDATION_ERROR");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const booking = qrToken
      ? await Pembayaran.findBookingByQrToken(qrToken, client)
      : await Pembayaran.findBookingByIdForUpdate(
          normalisasiId(bookingIdInput, "Booking"),
          client,
        );
    if (!booking) {
      throw new AppError("Tiket tidak ditemukan", 404, "NOT_FOUND");
    }

    const transaksi = await Pembayaran.findTransaksiByBookingId(booking.id, client);
    if (!transaksi || transaksi.payment_status !== "berhasil") {
      throw new AppError(
        "Pembayaran tiket belum berhasil",
        400,
        "PAYMENT_NOT_PAID",
      );
    }

    const now = new Date();
    if (booking.ticket_status === "check_in") {
      throw new AppError("Tiket sudah check-in", 409, "ALREADY_CHECKED_IN");
    }
    if (booking.ticket_status === "selesai") {
      await client.query("ROLLBACK");
      const existing = await Pembayaran.findAdminBookingById(booking.id);
      return formatAdminBooking(existing);
    }
    if (booking.ticket_status === "kadaluwarsa") {
      throw new AppError("Tiket sudah kedaluwarsa", 410, "TICKET_EXPIRED");
    }
    if (new Date(booking.end_at) < now) {
      await Pembayaran.setBookingTicketStatus(booking.id, "kadaluwarsa", client);
      await client.query("COMMIT");
      throw new AppError("Tiket sudah kedaluwarsa", 410, "TICKET_EXPIRED");
    }

    const updated = await Pembayaran.updateBookingCheckIn(
      {
        bookingId: booking.id,
        checkedInAt: now,
        checkedInBy: adminId,
        checkinVia,
      },
      client,
    );
    await client.query("COMMIT");

    const adminBooking = await Pembayaran.findAdminBookingById(booking.id);
    return {
      ...formatAdminBooking(adminBooking),
      checkedInAt: updated.checked_in_at,
      checkinVia: updated.checkin_via,
    };
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function ambilBookingMilikSaya(user) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const rows = await Pembayaran.findBookingsByUserId(userId);

  return rows.map((row) => ({
    id: String(row.id),
    bookingCode: row.booking_code,
    ruanganId: row.ruangan_id ? String(row.ruangan_id) : null,
    roomName: row.room_name || "",
    jenisName: row.jenis_name || "",
    nomorUnit: row.nomor_unit || "",
    startAt: row.start_at,
    endAt: row.end_at,
    ticketStatus: row.ticket_status,
    status: row.ticket_status,
    qrToken: row.qr_token || null,
    issuedAt: row.issued_at || null,
    createdAt: row.created_at || null,
    paymentStatus: row.payment_status,
    paymentChannel: row.payment_channel || null,
    paymentType: row.payment_type || null,
    grossAmount: row.amount != null ? Number(row.amount) : null,
    amount: row.amount != null ? Number(row.amount) : null,
    midtransOrderId: row.midtrans_order_id || null,
    transactionCode: row.transaction_code || null,
    expiresAt: row.expires_at || null,
  }));
}

export async function buatChargePembayaran(user, payload) {
  const userId = normalisasiId(user?.userId ?? user?.sub, "Pengguna");
  const channel = normalisasiChannel(
    payload?.channel ?? payload?.paymentChannel ?? payload?.metode ?? payload?.method,
  );
  const config = MIDTRANS_CHANNELS[channel];
  pastikanMidtransSiap();

  const metode = await Pembayaran.findMetodeByName(config.metodeName);
  if (!metode?.is_active) {
    throw new AppError(
      "Metode pembayaran belum aktif",
      400,
      "PAYMENT_METHOD_INACTIVE",
    );
  }

  const bookingIdInput = payload?.bookingId
    ? normalisasiId(payload.bookingId, "Booking")
    : null;

  if (bookingIdInput) {
    const bookingAwal = await Pembayaran.findBookingById(bookingIdInput);
    if (!bookingAwal) {
      throw new AppError("Booking tidak ditemukan", 404, "NOT_FOUND");
    }
    if (String(bookingAwal.user_id) !== String(userId) && user?.role !== "admin") {
      throw new AppError("Akses ditolak", 403, "FORBIDDEN");
    }
    if (new Date(bookingAwal.start_at) <= new Date()) {
      await batalkanBookingLama(bookingIdInput, user).catch(() => {});
      throw new AppError("Waktu reservasi sudah lewat", 410, "RESERVATION_TIME_PASSED");
    }
  }

  let konteks;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    if (bookingIdInput) {
      const booking = await Pembayaran.findBookingById(bookingIdInput, client);
      if (!booking) {
        throw new AppError("Booking tidak ditemukan", 404, "NOT_FOUND");
      }

      const room = await Pembayaran.findRuanganForBooking(booking.ruangan_id, client);
      if (!room) {
        throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
      }

      const conflict = await Pembayaran.hasSuccessfulConflictingBooking(
        {
          ruanganId: booking.ruangan_id,
          nomorUnit: booking.nomor_unit,
          startAt: booking.start_at,
          endAt: booking.end_at,
          excludeBookingId: bookingIdInput,
        },
        client,
      );
      if (conflict) {
        throw new AppError("Unit sudah dibooking pada waktu tersebut", 409, "UNIT_BOOKED");
      }

      let transaksi = await Pembayaran.findTransaksiByBookingId(bookingIdInput, client);
      if (transaksi?.payment_status === "berhasil") {
        await client.query("COMMIT");
        return formatResponsPembayaran({
          transaksi,
          room,
          unitCode: booking.nomor_unit,
          instructions: instruksiDariTransaksi(transaksi),
        });
      }

      if (!transaksi) {
        const durationHours = Math.round(
          (new Date(booking.end_at).getTime() - new Date(booking.start_at).getTime()) / 3600000,
        );
        const pricePerHour = Math.round(Number(room.price_per_hour));
        if (!Number.isFinite(pricePerHour) || pricePerHour <= 0 || durationHours < 1) {
          throw new AppError("Harga ruangan tidak valid", 500, "PRICE_INVALID");
        }
        const transactionCode = buatKode("TR");
        transaksi = await Pembayaran.createTransaksi(
          {
            transactionCode,
            userId,
            bookingId: booking.id,
            paymentMethodId: metode.id,
            amount: pricePerHour * durationHours,
            expiresAt: new Date(Date.now() + EXPIRY_MINUTES * 60000),
            midtransOrderId: transactionCode,
            paymentType: config.paymentType,
            paymentChannel: channel,
            paymentPayload: null,
            qrisPayload: null,
          },
          client,
        );
        konteks = {
          booking,
          room,
          unitCode: booking.nomor_unit,
          transaksi,
          grossAmount: Number(transaksi.amount),
          transaksiBaru: true,
        };
      } else {
        if (transaksi.payment_status === "kadaluwarsa") {
          await Pembayaran.setBookingTicketStatus(bookingIdInput, "pending", client);
        }
        konteks = {
          booking,
          room,
          unitCode: booking.nomor_unit,
          transaksi,
          grossAmount: Number(transaksi.amount),
          transaksiBaru: false,
        };
      }
    } else {
      const roomId = normalisasiId(
        payload?.ruanganId ?? payload?.roomId ?? payload?.room_id,
        "Ruangan",
      );
      const nomorUnit = normalisasiNomorUnit(
        payload?.nomorUnit ?? payload?.unitCode ?? payload?.selectedSeat ?? payload?.seat,
      );
      const { startAt, endAt, durationHours, isPast } = parseWaktuReservasi(payload);
      if (isPast) {
        throw new AppError("Waktu reservasi sudah lewat", 410, "RESERVATION_TIME_PASSED");
      }

      const room = await Pembayaran.findRuanganForBooking(roomId, client);
      if (!room) {
        throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
      }

      const conflict = await Pembayaran.hasSuccessfulConflictingBooking(
        { ruanganId: roomId, nomorUnit, startAt, endAt },
        client,
      );
      if (conflict) {
        throw new AppError("Unit sudah dibooking pada waktu tersebut", 409, "UNIT_BOOKED");
      }

      const pricePerHour = Math.round(Number(room.price_per_hour));
      if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
        throw new AppError("Harga ruangan tidak valid", 500, "PRICE_INVALID");
      }
      const grossAmount = pricePerHour * durationHours;
      const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60000);
      const bookingCode = buatKode("BK");
      const transactionCode = buatKode("TR");

      const booking = await Pembayaran.createBooking(
        { bookingCode, userId, ruanganId: roomId, nomorUnit, startAt, endAt },
        client,
      );
      const transaksi = await Pembayaran.createTransaksi(
        {
          transactionCode,
          userId,
          bookingId: booking.id,
          paymentMethodId: metode.id,
          amount: grossAmount,
          expiresAt,
          midtransOrderId: transactionCode,
          paymentType: config.paymentType,
          paymentChannel: channel,
          paymentPayload: null,
          qrisPayload: null,
        },
        client,
      );

      konteks = {
        booking,
        room,
        unitCode: nomorUnit,
        transaksi,
        grossAmount,
        transaksiBaru: true,
      };
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }

  const transaksiSaatIni = konteks.transaksi;
  const expiresAtSaatIni = transaksiSaatIni.expires_at
    ? new Date(transaksiSaatIni.expires_at)
    : null;
  const instructionsLama = instruksiDariTransaksi(transaksiSaatIni);

  if (
    transaksiSaatIni.payment_status === "menunggu_pembayaran" &&
    transaksiSaatIni.payment_channel === channel &&
    expiresAtSaatIni &&
    expiresAtSaatIni.getTime() > Date.now() &&
    (instructionsLama.vaNumber ||
      instructionsLama.qrUrl ||
      instructionsLama.deeplink ||
      instructionsLama.redirectUrl)
  ) {
    return formatResponsPembayaran({
      transaksi: transaksiSaatIni,
      room: konteks.room,
      unitCode: konteks.unitCode,
      instructions: instructionsLama,
    });
  }

  const userPayment = await Pembayaran.findPenggunaPaymentById(userId);
  if (!userPayment) {
    throw new AppError("Pengguna tidak ditemukan", 404, "NOT_FOUND");
  }

  const midtransOrderId = konteks.transaksiBaru
    ? transaksiSaatIni.midtrans_order_id
    : await orderIdBerikutnya(transaksiSaatIni);
  const expiresAt =
    expiresAtSaatIni && expiresAtSaatIni.getTime() > Date.now()
      ? expiresAtSaatIni
      : new Date(Date.now() + EXPIRY_MINUTES * 60000);
  const grossAmount = Math.round(Number(konteks.grossAmount));

  let response;
  try {
    response = await chargeMidtrans({
      channel,
      orderId: midtransOrderId,
      grossAmount,
      itemDetails: [
        {
          id: String(konteks.room.id),
          name: konteks.room.name,
          price: grossAmount,
          quantity: 1,
        },
      ],
      customerDetails: {
        first_name: userPayment.name,
        email: userPayment.email,
        ...(userPayment.phone ? { phone: userPayment.phone } : {}),
      },
      expiryMinutes: EXPIRY_MINUTES,
    });
  } catch (err) {
    await Pembayaran.updateTransaksiAfterChargeFailure(transaksiSaatIni.id, {
      charge_error: err.message,
      at: new Date().toISOString(),
    }).catch(() => {});
    throw err;
  }

  const instructions = ekstrakInstruksiPembayaran(response, channel);
  const updated = await Pembayaran.updateTransaksiCharge(transaksiSaatIni.id, {
    paymentMethodId: metode.id,
    amount: grossAmount,
    expiresAt,
    midtransOrderId,
    midtransTransactionId: response.transaction_id || "",
    paymentType: instructions.paymentType,
    paymentChannel: channel,
    paymentPayload: { response, instructions },
    qrisPayload: channel === "qris" ? instructions.qrString || instructions.qrUrl || "" : null,
  });

  return formatResponsPembayaran({
    transaksi: updated,
    room: konteks.room,
    unitCode: konteks.unitCode,
    instructions,
  });
}

async function sinkronkanStatusTransaksi(transaksi, notificationLike) {
  let paymentStatus = mapStatusMidtrans(notificationLike);
  const currentStatus = transaksi.payment_status;

  if (
    currentStatus === "berhasil" &&
    paymentStatus !== "berhasil" &&
    notificationLike.transaction_status !== "refund" &&
    notificationLike.transaction_status !== "partial_refund"
  ) {
    return transaksi;
  }

  let notificationPayload = notificationLike;

  if (paymentStatus === "berhasil" && transaksi.type === "booking") {
    const conflict = await Pembayaran.hasSuccessfulConflictingBooking({
      ruanganId: transaksi.ruangan_id,
      nomorUnit: transaksi.nomor_unit,
      startAt: transaksi.start_at,
      endAt: transaksi.end_at,
      excludeBookingId: transaksi.booking_id,
    });

    if (conflict) {
      let refundResult = null;
      try {
        refundResult = await refundMidtransTransaction(transaksi.midtrans_order_id);
      } catch (err) {
        refundResult = { error: err.message };
      }
      notificationPayload = {
        ...notificationLike,
        conflict_refund_required: true,
        refund_result: refundResult,
      };
      paymentStatus = "dibatalkan";
    }
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await Pembayaran.updateTransaksiStatus(
      transaksi.id,
      {
        paymentStatus,
        midtransTransactionId: notificationLike.transaction_id || "",
        paymentType: notificationLike.payment_type || "",
        notificationPayload,
      },
      client,
    );

    if (transaksi.booking_id) {
      if (paymentStatus === "berhasil" && transaksi.type === "booking") {
        await Pembayaran.setBookingTicketStatus(transaksi.booking_id, "belum_check_in", client);
      } else if (paymentStatus === "kadaluwarsa") {
        await Pembayaran.setBookingTicketStatus(transaksi.booking_id, "kadaluwarsa", client);
      } else if (paymentStatus === "gagal" || paymentStatus === "dibatalkan") {
        await Pembayaran.setBookingTicketStatus(transaksi.booking_id, "pending", client);
      }
    }

    await client.query("COMMIT");
    return updated;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

function validasiNominalNotifikasi(transaksi, notificationLike) {
  const grossAmount = Math.round(Number(notificationLike.gross_amount));
  if (!Number.isFinite(grossAmount) || grossAmount !== Math.round(Number(transaksi.amount))) {
    throw new AppError("Nominal pembayaran tidak sesuai", 400, "VALIDATION_ERROR");
  }
}

export async function tanganiWebhookPembayaran(notification) {
  if (!notification?.order_id) {
    throw new AppError("Notifikasi Midtrans tidak valid", 400, "VALIDATION_ERROR");
  }
  if (!verifikasiSignatureMidtrans(notification)) {
    throw new AppError("Signature Midtrans tidak valid", 401, "SIGNATURE_INVALID");
  }

  const transaksi = await Pembayaran.findTransaksiByMidtransOrderId(notification.order_id);
  if (!transaksi) {
    throw new AppError("Transaksi tidak ditemukan", 404, "NOT_FOUND");
  }
  validasiNominalNotifikasi(transaksi, notification);

  const updated = await sinkronkanStatusTransaksi(transaksi, notification);
  return {
    midtransOrderId: updated.midtrans_order_id,
    paymentStatus: updated.payment_status,
    bookingId: updated.booking_id ? String(updated.booking_id) : null,
  };
}

export async function ambilStatusPembayaran(user, midtransOrderId) {
  const transaksi = await Pembayaran.findTransaksiByMidtransOrderId(midtransOrderId);
  if (!transaksi) {
    throw new AppError("Transaksi tidak ditemukan", 404, "NOT_FOUND");
  }
  if (String(transaksi.user_id) !== String(user?.userId ?? user?.sub) && user?.role !== "admin") {
    throw new AppError("Akses ditolak", 403, "FORBIDDEN");
  }

  if (transaksi.payment_status === "berhasil") {
    return {
      midtransOrderId: transaksi.midtrans_order_id,
      paymentStatus: transaksi.payment_status,
      grossAmount: Number(transaksi.amount),
      expiresAt: transaksi.expires_at,
      bookingId: transaksi.booking_id ? String(transaksi.booking_id) : null,
      ticketActive: true,
    };
  }

  const statusMidtrans = await ambilStatusMidtrans(midtransOrderId);

  // Belum ada transaksi pembayaran di Midtrans (mis. sesi Snap yang
  // belum dipilih metode bayarnya): status lokal apa adanya (biasanya
  // menunggu_pembayaran), bukan error. Polling/webhook akan
  // menyinkronkan begitu pembayaran terbentuk di Midtrans.
  if (!statusMidtrans) {
    await kedaluwarsakanTransaksiMeefoodJikaLewatBatas(transaksi).catch(() => {});
    return {
      midtransOrderId: transaksi.midtrans_order_id,
      paymentStatus: transaksi.payment_status,
      grossAmount: Number(transaksi.amount),
      expiresAt: transaksi.expires_at,
      bookingId: transaksi.booking_id ? String(transaksi.booking_id) : null,
      ticketActive: transaksi.payment_status === "berhasil",
    };
  }

  validasiNominalNotifikasi(transaksi, statusMidtrans);
  const updated = await sinkronkanStatusTransaksi(transaksi, statusMidtrans);

  // Midtrans tetap sumber kebenaran untuk keberhasilan; bila Midtrans
  // masih pending tetapi batas bayar MeeFood sudah lewat, tandai lokal.
  await kedaluwarsakanTransaksiMeefoodJikaLewatBatas(updated).catch(() => {});

  return {
    midtransOrderId: updated.midtrans_order_id,
    paymentStatus: updated.payment_status,
    grossAmount: Number(updated.amount),
    expiresAt: updated.expires_at,
    bookingId: updated.booking_id ? String(updated.booking_id) : null,
    ticketActive: updated.payment_status === "berhasil",
  };
}
