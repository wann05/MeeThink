import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate, useParams } from "react-router-dom";
import QRCode from "react-qr-code";
import { useAuth } from "../../../context/authContext.js";
import { formatPrice } from "../../../data/rooms.js";
import qrGagalImage from "../../../assets/img/qr-gagal.png";

const MONTH_NAMES_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-[14px] leading-[1.5]">
      <span className="shrink-0 font-medium text-black/50">{label}</span>
      <span className="text-right font-semibold break-words text-black">
        {value}
      </span>
    </div>
  );
}

function InfoCard({ title, children }) {
  return (
    <section>
      <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
        {title}
      </h3>
      <div className="space-y-3 rounded-xl border border-black/10 bg-white p-5">
        {children}
      </div>
    </section>
  );
}

function formatTanggal(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return `${date.getDate()} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
}

function formatWaktu(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  }).format(date);
  return time.replace(":", ".");
}

function formatDurasi(startAt, endAt) {
  if (!startAt || !endAt) return "-";
  const diffMinutes = Math.round(
    (new Date(endAt).getTime() - new Date(startAt).getTime()) / 60000,
  );
  if (!Number.isFinite(diffMinutes) || diffMinutes <= 0) return "-";

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  if (!hours) return `${minutes} Menit`;
  if (!minutes) return `${hours} Jam`;
  return `${hours} Jam ${minutes} Menit`;
}

function formatCurrency(value) {
  return `IDR ${formatPrice(Number(value) || 0)}`;
}

function labelStatusTiket(ticket) {
  const ticketStatus = String(ticket?.ticketStatus || ticket?.status || "");
  const paymentStatus = String(ticket?.paymentStatus || "");
  const endAt = ticket?.endAt ? new Date(ticket.endAt) : null;
  const expiresAt = ticket?.expiresAt ? new Date(ticket.expiresAt) : null;
  const now = new Date();
  const sudahLewatPakai = endAt && now >= endAt;
  const pembayaranHabis = expiresAt && now >= expiresAt;

  if (paymentStatus !== "berhasil") {
    if (paymentStatus === "menunggu_pembayaran") {
      return pembayaranHabis ? "Kadaluwarsa" : "Pending";
    }
    if (paymentStatus === "kadaluwarsa") return "Kadaluwarsa";
    if (paymentStatus === "dibatalkan") return "Dibatalkan";
    if (paymentStatus === "gagal") return "Gagal";
    return sudahLewatPakai ? "Kadaluwarsa" : "Pending";
  }

  if (ticketStatus === "check_in") {
    return sudahLewatPakai ? "Selesai" : "Check-in";
  }
  if (ticketStatus === "selesai") return "Selesai";
  if (ticketStatus === "kadaluwarsa") return "Kadaluwarsa";

  return sudahLewatPakai ? "Kadaluwarsa" : "Belum check-in";
}

function labelMetodePembayaran(channel, paymentType) {
  const labels = {
    bca: "BCA Virtual Account",
    bri: "BRI Virtual Account",
    bni: "BNI Virtual Account",
    mandiri: "Mandiri Virtual Account",
    qris: "QRIS",
    gopay: "GoPay",
    shopeepay: "ShopeePay",
    dana: "DANA",
    bank_transfer: "Virtual Account",
  };
  return labels[String(channel ?? "").toLowerCase()] || paymentType || "-";
}

export default function DetailTiket() {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading, authFetch } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return undefined;

    let active = true;

    async function loadTicket() {
      if (!user) {
        setError("Silakan login untuk melihat tiket.");
        setLoading(false);
        return;
      }

      try {
        const response = await authFetch(`/reservasi/${ticketId}`);
        const data = response?.data ?? response;
        if (active) setTicket(data);
      } catch (err) {
        if (active) setError(err?.message || "Gagal memuat detail tiket.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTicket();

    return () => {
      active = false;
    };
  }, [ticketId, user, authLoading, authFetch]);

  const room = ticket?.room ?? {};
  const ticketStatusLabel = labelStatusTiket(ticket);
  const isPending = ticketStatusLabel === "Pending";
  const qrBelumTersedia = ticket?.paymentStatus !== "berhasil";
  const canShowQr =
    ticket?.paymentStatus === "berhasil" &&
    Boolean(ticket?.qrToken) &&
    (ticketStatusLabel === "Belum check-in" ||
      ticketStatusLabel === "Check-in");

  // Status ini tidak boleh menampilkan QR asli: tampilkan ilustrasi QR terkunci.
  const tampilQrGagal =
    ticketStatusLabel === "Selesai" ||
    ticketStatusLabel === "Kadaluwarsa" ||
    ticketStatusLabel === "Pending";

  const keteranganQr = canShowQr
    ? "Tunjukkan QR Code ini kepada kasir saat melakukan check-in untuk memverifikasi tiketmu"
    : ticketStatusLabel === "Selesai"
      ? "Tiket ini sudah selesai digunakan, sehingga QR tidak dapat dipakai lagi untuk check-in."
      : ticketStatusLabel === "Kadaluwarsa"
        ? "Tiket ini sudah kadaluwarsa dan tidak dapat digunakan lagi."
        : ticketStatusLabel === "Pending"
          ? "QR check-in akan tersedia setelah pembayaran berhasil."
          : ticket?.paymentStatus === "berhasil"
            ? "QR tidak dapat digunakan karena masa pemakaian tiket sudah habis."
            : "QR check-in akan tersedia setelah pembayaran berhasil.";

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <button
            type="button"
            aria-label="Kembali"
            title="Kembali"
            onClick={() => navigate(-1)}
            className="group inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-all hover:bg-black/5 active:scale-95 active:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
          >
            <Icon
              icon="famicons:chevron-back"
              className="h-6 w-6 transition-transform group-hover:-translate-x-0.5"
            />
          </button>
          <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
            Detail Tiket
          </h2>
        </div>
        <p className="text-sm leading-[1.5] font-medium text-black/50">
          Temukan tiket aktifmu di sini dan gunakan untuk check-in saat tiba di
          meeThink
        </p>
      </div>

      {loading ? (
        <p className="text-sm font-medium text-black/50">Memuat detail tiket...</p>
      ) : error || !ticket ? (
        <p className="text-sm font-medium text-red-600">
          {error || "Tiket tidak ditemukan."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-6">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
            <InfoCard title="Informasi Tiket">
              <InfoRow
                label="ID Order"
                value={ticket.midtransOrderId || ticket.transactionCode || "-"}
              />
              <InfoRow label="Kode Booking" value={ticket.bookingCode || "-"} />
              <InfoRow label="Status Tiket" value={ticketStatusLabel} />
              <InfoRow label="Tanggal Booking" value={formatTanggal(ticket.startAt)} />
              <InfoRow
                label="Waktu Mulai dan Selesai"
                value={`${formatWaktu(ticket.startAt)} - ${formatWaktu(ticket.endAt)} WIB`}
              />
              <InfoRow
                label="Durasi Penggunaan"
                value={formatDurasi(ticket.startAt, ticket.endAt)}
              />
              <InfoRow
                label="Tanggal Penerbitan Tiket"
                value={formatTanggal(ticket.issuedAt || ticket.createdAt)}
              />
            </InfoCard>

            <InfoCard title="Informasi Ruangan">
              <InfoRow
                label="Jenis Ruangan"
                value={room.jenis_name || ticket.jenisName || "-"}
              />
              <InfoRow label="Nomor Meja" value={ticket.nomorUnit || "-"} />
              <InfoRow
                label="Harga per jam"
                value={formatCurrency(room.price_per_hour)}
              />
              <InfoRow
                label="Kapasitas"
                value={
                  room.capacity_max ? `${room.capacity_max} Orang` : "-"
                }
              />
            </InfoCard>

            <InfoCard title="Pembayaran">
              <InfoRow label="Subtotal" value={formatCurrency(ticket.grossAmount)} />
              <InfoRow
                label="Metode Pembayaran"
                value={labelMetodePembayaran(
                  ticket.paymentChannel,
                  ticket.paymentType,
                )}
              />
              {isPending && ticket.expiresAt && (
                <InfoRow
                  label="Batas Pembayaran"
                  value={`${formatTanggal(ticket.expiresAt)} ${formatWaktu(ticket.expiresAt)} WIB`}
                />
              )}
            </InfoCard>
          </div>

          <section className="min-w-0">
            <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
              Kode QR
            </h3>
            <div className="rounded-xl border border-black/10 bg-white p-6 mb-5">
              <div className="mx-auto h-48 w-48 sm:h-56 sm:w-56">
                {canShowQr ? (
                  <QRCode
                    value={ticket.qrToken}
                    size={224}
                    style={{ width: "100%", height: "100%" }}
                  />
                ) : tampilQrGagal ? (
                  <img
                    src={qrGagalImage}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                ) : qrBelumTersedia ? (
                  <div
                    role="img"
                    aria-label="QR belum tersedia"
                    className="flex h-full w-full flex-col items-center justify-center gap-3"
                  >
                    <Icon
                      icon="lucide:x"
                      aria-hidden="true"
                      className="h-20 w-20 text-red-500"
                    />
                    <span className="text-center text-[13px] font-semibold text-black/50">
                      QR belum tersedia
                    </span>
                  </div>
                ) : (
                  <Icon
                    icon="carbon:qr-code"
                    aria-hidden="true"
                    className="h-full w-full text-black"
                  />
                )}
              </div>
            </div>
            <p className="text-xs leading-[1.5] font-medium text-black/50">
              {keteranganQr}
            </p>
            {isPending && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() =>
                    navigate(`/metode-pembayaran?bookingId=${ticketId}`)
                  }
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
                >
                  <Icon icon="lucide:wallet" className="h-4 w-4" />
                  Bayar Sekarang
                </button>
                <p className="m-0 mt-2 text-center text-[12px] leading-[1.5] font-medium text-black/40">
                  Pilih metode pembayaran apa pun.
                  {ticket.expiresAt
                    ? ` Batas waktu pembayaran tetap ${formatTanggal(ticket.expiresAt)} ${formatWaktu(ticket.expiresAt)} WIB.`
                    : ""}
                </p>
              </div>
            )}
          </section>
        </div>
      )}
    </section>
  );
}
