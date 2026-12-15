import crypto from "crypto";
import midtransClient from "midtrans-client";
import AppError from "./AppError.js";

export const MIDTRANS_CHANNELS = {
  bca: {
    id: "bca",
    name: "BCA Virtual Account",
    metodeName: "BCA Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    snapPaymentType: "bca_va",
    bank: "bca",
  },
  bri: {
    id: "bri",
    name: "BRI Virtual Account",
    metodeName: "BRI Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    snapPaymentType: "bri_va",
    bank: "bri",
  },
  bni: {
    id: "bni",
    name: "BNI Virtual Account",
    metodeName: "BNI Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    snapPaymentType: "bni_va",
    bank: "bni",
  },
  mandiri: {
    id: "mandiri",
    name: "Mandiri Virtual Account",
    metodeName: "Mandiri Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    snapPaymentType: "mandiri_va",
    bank: "mandiri_bill",
  },
  qris: {
    id: "qris",
    name: "QRIS",
    metodeName: "QRIS",
    type: "qris",
    paymentType: "qris",
    snapPaymentType: "qris",
  },
  gopay: {
    id: "gopay",
    name: "GoPay",
    metodeName: "GoPay",
    type: "ewallet",
    paymentType: "gopay",
    snapPaymentType: "gopay",
  },
  shopeepay: {
    id: "shopeepay",
    name: "ShopeePay",
    metodeName: "ShopeePay",
    type: "ewallet",
    paymentType: "shopeepay",
    snapPaymentType: "shopeepay",
  },
  dana: {
    id: "dana",
    name: "DANA",
    metodeName: "DANA",
    type: "ewallet",
    paymentType: "dana",
    snapPaymentType: "dana",
  },
};

const DEFAULT_ENABLED_CHANNELS = [
  "bca",
  "bni",
  "bri",
  "mandiri",
  "qris",
  "gopay",
  "shopeepay",
  "dana",
];

export function channelAktifDariEnv() {
  const raw = process.env.MIDTRANS_ENABLED_CHANNELS?.trim();
  if (!raw) return [...DEFAULT_ENABLED_CHANNELS];
  return raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => MIDTRANS_CHANNELS[item]);
}

export function ambilKonfigurasiMidtrans() {
  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim();
  const clientKey = process.env.MIDTRANS_CLIENT_KEY?.trim() || "";
  const isProduction =
    String(process.env.MIDTRANS_IS_PRODUCTION ?? "false").toLowerCase() ===
    "true";

  if (!serverKey) {
    throw new AppError(
      "Midtrans belum dikonfigurasi: MIDTRANS_SERVER_KEY belum diatur",
      503,
      "MIDTRANS_NOT_CONFIGURED",
    );
  }

  // Kunci sandbox selalu berprefix "SB-", kunci production tidak. Pasangan
  // key/env yang tertukar membuat Midtrans menolak request (401/403).
  const isSandboxKey = serverKey.startsWith("SB-");
  if (isSandboxKey === isProduction) {
    throw new AppError(
      "Konfigurasi Midtrans tidak cocok: MIDTRANS_SERVER_KEY sandbox/production " +
        "tidak sepadan dengan MIDTRANS_IS_PRODUCTION. Samakan keduanya " +
        "(sandbox: key SB-* dengan MIDTRANS_IS_PRODUCTION=false).",
      503,
      "MIDTRANS_ENV_MISMATCH",
    );
  }
  return { serverKey, clientKey, isProduction };
}

export function pastikanMidtransSiap() {
  return ambilKonfigurasiMidtrans();
}

function buatCoreApi() {
  const config = ambilKonfigurasiMidtrans();
  return new midtransClient.CoreApi({
    isProduction: config.isProduction,
    serverKey: config.serverKey,
    clientKey: config.clientKey,
  });
}

function buatSnapApi() {
  const config = ambilKonfigurasiMidtrans();
  return new midtransClient.Snap({
    isProduction: config.isProduction,
    serverKey: config.serverKey,
    clientKey: config.clientKey,
  });
}

function statusHttpErrorMidtrans(err) {
  const status = err?.httpStatusCode ?? err?.ApiResponse?.status_code;
  const parsed = Number(status);
  return Number.isFinite(parsed) && status != null && status !== "" ? parsed : null;
}

function apakahAccessDenied(err) {
  return statusHttpErrorMidtrans(err) === 403;
}

function pesanErrorMidtrans(err) {
  // 403 {"error":"Access denied"} dari Midtrans berarti Server Key tidak
  // punya izin untuk API yang dipanggil. Sejak Midtrans memakai access key
  // granular, izin tiap produk harus di-set "Write" saat key dibuat
  // (Dashboard > Settings > Access Keys): Core API untuk /v2/charge dan
  // Snap Checkout untuk /snap/v1/transactions.
  if (apakahAccessDenied(err)) {
    return (
      "Midtrans menolak akses (403 Access denied): MIDTRANS_SERVER_KEY tidak " +
      "memiliki izin untuk API ini. Di Dashboard Midtrans (Settings > Access " +
      "Keys), buat Server Key dengan izin Core API = Write dan Snap Checkout " +
      "= Write, lalu perbarui MIDTRANS_SERVER_KEY di backend/.env."
    );
  }
  const apiResponse = err?.ApiResponse;
  if (Array.isArray(apiResponse?.error_messages) && apiResponse.error_messages.length) {
    return apiResponse.error_messages.join(", ");
  }
  if (apiResponse?.status_message) return String(apiResponse.status_message);
  return err?.message || "Gagal menghubungi Midtrans";
}

export async function chargeMidtrans({
  channel,
  orderId,
  grossAmount,
  itemDetails,
  customerDetails,
  expiryMinutes = 15,
}) {
  const config = MIDTRANS_CHANNELS[channel];
  if (!config) {
    throw new AppError("Metode pembayaran tidak valid", 400, "VALIDATION_ERROR");
  }

  const parameter = {
    payment_type: config.paymentType,
    transaction_details: {
      order_id: orderId,
      gross_amount: grossAmount,
    },
    item_details: itemDetails,
    customer_details: customerDetails,
    expiry: {
      unit: "minutes",
      duration: expiryMinutes,
    },
  };

  if (config.bank) {
    parameter.bank_transfer = { bank: config.bank };
  }

  const callbackUrl = (
    process.env.MIDTRANS_CALLBACK_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:5173"
  ).replace(/\/+$/, "");

  if (channel === "gopay") {
    parameter.gopay = {
      enable_callback: true,
      callback_url: callbackUrl,
    };
  } else if (channel === "shopeepay") {
    parameter.shopeepay = {
      callback_url: callbackUrl,
    };
  } else if (channel === "dana") {
    parameter.dana = {
      callback_url: callbackUrl,
    };
  }

  const chargeViaSnap = async () => {
    const snapParameter = {
      transaction_details: parameter.transaction_details,
      item_details: parameter.item_details,
      customer_details: parameter.customer_details,
      enabled_payments: [config.snapPaymentType],
      expiry: parameter.expiry,
    };
    if (channel === "gopay") {
      snapParameter.gopay = { enable_callback: true, callback_url: callbackUrl };
    } else if (channel === "shopeepay" || channel === "dana") {
      snapParameter[channel] = { callback_url: callbackUrl };
    }
    return await buatSnapApi().createTransaction(snapParameter);
  };

  try {
    if (channel === "dana") {
      // DANA tidak didukung Core /v2/charge (Midtrans menolak payment_type=dana),
      // jadi dibuat lewat Snap token dengan enabled_payments=["dana"].
      return await chargeViaSnap();
    }
    return await buatCoreApi().charge(parameter);
  } catch (err) {
    // Server Key tanpa izin Core API Write ditolak Midtrans dengan
    // 403 {"error":"Access denied"} pada POST /v2/charge, walau izin Snap
    // Checkout-nya ada. Fallback ke Snap (token + redirect_url) agar
    // pembayaran tetap jalan; perbaiki izin key di dashboard agar Core
    // bisa dipakai lagi (VA/QR langsung, tanpa redirect).
    if (channel !== "dana" && apakahAccessDenied(err)) {
      try {
        console.warn(
          `Core charge ${channel} ditolak 403, fallback ke Snap untuk order ${orderId}`,
        );
        return await chargeViaSnap();
      } catch (snapErr) {
        throw new AppError(
          pesanErrorMidtrans(snapErr),
          502,
          "MIDTRANS_CHARGE_FAILED",
        );
      }
    }
    throw new AppError(
      pesanErrorMidtrans(err),
      502,
      "MIDTRANS_CHARGE_FAILED",
    );
  }
}

export async function ambilStatusMidtrans(orderId) {
  try {
    return await buatCoreApi().transaction.status(orderId);
  } catch (err) {
    // 404 "Transaction doesn't exist": order belum menjadi transaksi
    // pembayaran di Midtrans. Normal untuk sesi Snap yang baru dibuat
    // (pembayaran baru terbentuk setelah user memilih metode di halaman
    // Snap). Kembalikan null agar pemanggil memperlakukannya sebagai
    // belum dibayar, bukan error.
    if (statusHttpErrorMidtrans(err) === 404) return null;
    throw new AppError(pesanErrorMidtrans(err), 502, "MIDTRANS_STATUS_FAILED");
  }
}

export async function expireMidtransTransaction(orderId) {
  try {
    return await buatCoreApi().transaction.expire(orderId);
  } catch (err) {
    throw new AppError(pesanErrorMidtrans(err), 502, "MIDTRANS_EXPIRE_FAILED");
  }
}

export async function refundMidtransTransaction(orderId) {
  try {
    return await buatCoreApi().transaction.refund(orderId, {});
  } catch (err) {
    throw new AppError(pesanErrorMidtrans(err), 502, "MIDTRANS_REFUND_FAILED");
  }
}

export function verifikasiSignatureMidtrans(notification) {
  const { order_id, status_code, gross_amount, signature_key } =
    notification ?? {};
  if (!order_id || !status_code || !gross_amount || !signature_key) {
    return false;
  }

  // Key granular baru terpisah dari Signature Secret Key; bila dashboard
  // sudah memakai secret berbeda, isi MIDTRANS_SIGNATURE_KEY. Tanpa env
  // itu, perilaku lama (signature dihitung dengan Server Key) dipertahankan.
  const { serverKey } = ambilKonfigurasiMidtrans();
  const signatureKey = process.env.MIDTRANS_SIGNATURE_KEY?.trim() || serverKey;
  const payload = `${order_id}${status_code}${gross_amount}${signatureKey}`;
  const computed = crypto.createHash("sha512").update(payload).digest("hex");
  const computedBuffer = Buffer.from(computed, "utf8");
  const signatureBuffer = Buffer.from(String(signature_key), "utf8");
  if (computedBuffer.length !== signatureBuffer.length) return false;
  return crypto.timingSafeEqual(computedBuffer, signatureBuffer);
}

export function mapStatusMidtrans(notification) {
  const status = String(notification?.transaction_status ?? "").toLowerCase();
  const fraudStatus = String(notification?.fraud_status ?? "").toLowerCase();

  if (status === "settlement") return "berhasil";
  if (status === "capture") {
    if (fraudStatus === "accept") return "berhasil";
    if (fraudStatus === "challenge") return "menunggu_pembayaran";
    return "gagal";
  }
  if (status === "pending") return "menunggu_pembayaran";
  if (status === "expire") return "kadaluwarsa";
  if (status === "cancel") return "dibatalkan";
  if (status === "deny") return "gagal";
  if (status === "refund" || status === "partial_refund") return "dibatalkan";
  return "menunggu_pembayaran";
}

export function ekstrakInstruksiPembayaran(response, channel) {
  const config = MIDTRANS_CHANNELS[channel];
  const actions = Array.isArray(response?.actions) ? response.actions : [];
  const actionByName = (name) => actions.find((action) => action.name === name);

  let vaNumber = "";
  if (Array.isArray(response?.va_numbers) && response.va_numbers[0]?.va_number) {
    vaNumber = String(response.va_numbers[0].va_number);
  } else if (response?.permata_va_number) {
    vaNumber = String(response.permata_va_number);
  }

  let paymentCode = "";
  if (response?.biller_code && response?.bill_key) {
    paymentCode = `${response.biller_code}${response.bill_key}`;
    vaNumber = paymentCode;
  } else if (response?.payment_code) {
    paymentCode = String(response.payment_code);
    vaNumber = paymentCode;
  }

  const qrAction =
    actionByName("generate-qr-code") || actionByName("deeplink-redirect");
  const redirectAction = actionByName("redirect_url");

  return {
    paymentType: response?.payment_type || config?.paymentType || "",
    vaNumber,
    paymentCode,
    qrUrl: channel === "qris" ? qrAction?.url || "" : "",
    qrString: response?.qr_string || "",
    deeplink: actionByName("deeplink-redirect")?.url || "",
    redirectUrl:
      redirectAction?.url || qrAction?.url || response?.redirect_url || "",
    actions,
  };
}
