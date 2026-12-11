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
    bank: "bca",
  },
  bri: {
    id: "bri",
    name: "BRI Virtual Account",
    metodeName: "BRI Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    bank: "bri",
  },
  bni: {
    id: "bni",
    name: "BNI Virtual Account",
    metodeName: "BNI Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    bank: "bni",
  },
  mandiri: {
    id: "mandiri",
    name: "Mandiri Virtual Account",
    metodeName: "Mandiri Virtual Account",
    type: "bank",
    paymentType: "bank_transfer",
    bank: "mandiri_bill",
  },
  qris: {
    id: "qris",
    name: "QRIS",
    metodeName: "QRIS",
    type: "qris",
    paymentType: "qris",
  },
  gopay: {
    id: "gopay",
    name: "GoPay",
    metodeName: "GoPay",
    type: "ewallet",
    paymentType: "gopay",
  },
  shopeepay: {
    id: "shopeepay",
    name: "ShopeePay",
    metodeName: "ShopeePay",
    type: "ewallet",
    paymentType: "shopeepay",
  },
  dana: {
    id: "dana",
    name: "DANA",
    metodeName: "DANA",
    type: "ewallet",
    paymentType: "dana",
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

function pesanErrorMidtrans(err) {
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

  try {
    if (channel === "dana") {
      // DANA tidak didukung Core /v2/charge (Midtrans menolak payment_type=dana),
      // jadi dibuat lewat Snap token dengan enabled_payments=["dana"].
      return await buatSnapApi().createTransaction({
        transaction_details: parameter.transaction_details,
        item_details: parameter.item_details,
        customer_details: parameter.customer_details,
        enabled_payments: ["dana"],
        dana: { callback_url: callbackUrl },
        expiry: parameter.expiry,
      });
    }
    return await buatCoreApi().charge(parameter);
  } catch (err) {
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

  const { serverKey } = ambilKonfigurasiMidtrans();
  const payload = `${order_id}${status_code}${gross_amount}${serverKey}`;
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
