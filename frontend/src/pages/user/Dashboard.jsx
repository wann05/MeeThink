import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import QRCode from "react-qr-code";
import { useAuth } from "../../context/authContext.js";
import tiketGagalImage from "../../assets/img/tiket-gagal.png";
import {
  usePopupTransition,
  useRetainedValue,
} from "../../utils/usePopupTransition.js";

const NAMA_BULAN = [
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

const pad = (value) => String(value).padStart(2, "0");

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTanggal(date) {
  if (!date) return "-";
  return `${pad(date.getDate())} ${NAMA_BULAN[date.getMonth()]} ${date.getFullYear()}`;
}

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

function getGreeting(hour) {
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 19) return "Selamat Sore";
  return "Selamat Malam";
}

function formatWaktu(value) {
  const date = toDate(value);
  if (!date) return "-";
  return `${pad(date.getHours())}.${pad(date.getMinutes())}`;
}

function formatDurasi(startAt, endAt) {
  const start = toDate(startAt);
  const end = toDate(endAt);
  if (!start || !end) return "-";
  const diffMinutes = Math.round((end.getTime() - start.getTime()) / 60000);
  if (!Number.isFinite(diffMinutes) || diffMinutes <= 0) return "-";
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  if (!hours) return `${minutes} Menit`;
  if (!minutes) return `${hours} Jam`;
  return `${hours} Jam ${minutes} Menit`;
}

function labelStatusTiket(row) {
  const ticketStatus = String(row?.ticketStatus || row?.status || "");
  const paymentStatus = String(row?.paymentStatus || "");
  const endAt = toDate(row?.endAt);
  const expiresAt = toDate(row?.expiresAt);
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

function mapBooking(row) {
  return {
    id: row?.bookingCode || String(row?.id ?? ""),
    bookingId: String(row?.id ?? ""),
    ruangan: row?.roomName || row?.jenisName || "Ruangan",
    kursi: row?.nomorUnit || "-",
    tanggalBooking: toDate(row?.createdAt || row?.startAt),
    tanggalPenggunaan: toDate(row?.startAt),
    mulai: formatWaktu(row?.startAt),
    selesai: formatWaktu(row?.endAt),
    durasi: formatDurasi(row?.startAt, row?.endAt),
    status: labelStatusTiket(row),
    total: Number(row?.grossAmount ?? row?.amount) || 0,
    metode: row?.paymentChannel || row?.paymentType || "-",
    qrToken: row?.qrToken || "",
  };
}

function mapTransaction(row) {
  return {
    id: row?.id || "-",
    jenis: row?.jenis || "-",
    tanggal: toDate(row?.tanggal),
    metode: row?.metode || "-",
    status: row?.status || "-",
    total: Number(row?.total) || 0,
  };
}

const BADGE_STYLES = {
  "Belum check-in": "bg-light-purple text-white",
  "Check-in": "bg-light-purple text-white",
  Pending: "bg-amber-50 text-amber-700",
  Berhasil: "bg-emerald-50 text-emerald-700",
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Gagal: "bg-red-50 text-red-600",
  Dibatalkan: "bg-black/5 text-black/60",
  Kadaluwarsa: "bg-red-50 text-red-600",
  Selesai: "bg-black/5 text-black/40",
};

const JENIS_BADGE_STYLES = {
  "Booking Ruangan": "bg-primary/10 text-primary",
  "Mee Food": "bg-navy/10 text-navy",
};

const thClass =
  "whitespace-nowrap px-5 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-6";
const tdClass =
  "whitespace-nowrap px-5 py-3.5 text-left text-[14px] font-medium text-black sm:px-6";

function SummaryCard({ label, value, icon }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium leading-[1.4] text-black/50">
          {label}
        </p>
        <Icon icon={icon} aria-hidden="true" className="h-5 w-5 text-primary" />
      </div>
      <p className="m-0 mt-4 whitespace-nowrap text-[24px] font-bold leading-none tracking-tight text-black xl:text-[26px]">
        {value}
      </p>
    </article>
  );
}

function SectionHeader({ title, to }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
      <h3 className="m-0 text-[16px] font-semibold leading-[1.3] text-black">
        {title}
      </h3>
      {to && (
        <Link
          to={to}
          className="shrink-0 text-[13px] font-semibold text-primary hover:underline"
        >
          Lihat Semua
        </Link>
      )}
    </div>
  );
}

function StatusBadge({ status, className = "px-2.5 py-1 text-[11px]" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full font-semibold leading-none ${className} ${
        BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

function JenisBadge({ jenis }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        JENIS_BADGE_STYLES[jenis] ?? "bg-black/5 text-black/60"
      }`}
    >
      {jenis}
    </span>
  );
}

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-thin-purple">
        <Icon icon={icon} aria-hidden="true" className="h-5 w-5 text-primary" />
      </div>
      <p className="mt-4 text-sm font-semibold text-black">{title}</p>
      {description && (
        <p className="mt-1 text-sm font-medium text-black/50">{description}</p>
      )}
    </div>
  );
}

function QrModal({ booking: bookingInput, open = true, onClose }) {
  const booking = useRetainedValue(bookingInput);
  const { mounted, visible } = usePopupTransition(open);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!mounted || !booking) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`QR Code ${booking.ruangan}`}
        className={`max-h-[calc(100vh-2rem)] w-full max-w-sm overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-left transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-bold leading-[1.3] tracking-tight text-black">
              QR Code
            </h2>
            <p className="mt-1 text-sm font-medium leading-[1.5] text-black/50">
              {booking.ruangan}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-black/40 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <Icon icon="bx:x" aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <div className="mx-auto h-52 w-52">
            {booking.qrToken ? (
              <QRCode
                value={booking.qrToken}
                size={208}
                style={{ width: "100%", height: "100%" }}
              />
            ) : (
              <Icon
                icon="carbon:qr-code"
                aria-hidden="true"
                className="h-full w-full text-black"
              />
            )}
          </div>
          <p className="mt-4 text-center text-sm font-semibold text-black">
            {booking.id}
          </p>
        </div>
      </div>
    </div>
  );
}

function ActiveTicketCard({ booking, onShowQr }) {
  const navigate = useNavigate();
  const detailPath = `/user/tiket-saya/${booking.bookingId || booking.id}`;

  const handleNavigate = () => navigate(detailPath);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleNavigate}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleNavigate();
        }
      }}
      className="flex w-full cursor-pointer items-stretch gap-3 rounded-xl border border-black/10 bg-white px-3.5 py-3 text-left transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:gap-4 sm:px-5 sm:py-4"
    >
      <div className="flex w-14 shrink-0 items-center justify-center sm:w-16">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onShowQr(booking);
          }}
          aria-label={`Tampilkan QR Code ${booking.id}`}
          className="h-12 w-12 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:h-[60px] sm:w-[60px]"
        >
          {booking.qrToken ? (
            <QRCode
              value={booking.qrToken}
              size={60}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <Icon
              icon="carbon:qr-code"
              aria-hidden="true"
              className="h-full w-full text-black"
            />
          )}
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <div className="min-w-0">
            <h3 className="m-0 text-[14px] font-semibold leading-[1.3] text-black sm:text-[15px] xl:text-[17px]">
              {booking.ruangan}
            </h3>
            <p className="mt-0.5 text-[12px] font-medium leading-[1.4] text-black/40 sm:mt-1 sm:text-[13px] xl:text-[14px]">
              {booking.kursi}
            </p>
          </div>

          <StatusBadge
            status={booking.status}
            className="px-3 py-1 text-[11px] sm:px-4 sm:py-1.5 sm:text-[12px]"
          />
        </div>

        <p className="mt-5 text-right text-[11px] font-medium leading-[1.4] text-black/40 sm:mt-8 sm:text-[12px]">
          {formatTanggal(booking.tanggalPenggunaan)}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, loading: authLoading, authFetch } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qrTarget, setQrTarget] = useState(null);

  const loadedAt = new Date();
  const greeting = getGreeting(loadedAt.getHours());

  useEffect(() => {
    if (authLoading) return undefined;

    let active = true;

    async function muatDashboard() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const [bookingResponse, transactionResponse] = await Promise.all([
          authFetch("/reservasi"),
          authFetch("/transaksi/saya"),
        ]);
        if (!active) return;

        const bookingData = Array.isArray(bookingResponse?.data)
          ? bookingResponse.data
          : [];
        const transactionData = Array.isArray(transactionResponse?.data)
          ? transactionResponse.data
          : [];

        setBookings(bookingData.map(mapBooking));
        setTransactions(transactionData.map(mapTransaction));
        setError("");
      } catch (err) {
        if (active) setError(err?.message || "Gagal memuat dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }

    muatDashboard();

    return () => {
      active = false;
    };
  }, [user, authLoading, authFetch]);

  const activeBookings = bookings
    .filter((booking) =>
      ["Belum check-in", "Check-in", "Pending"].includes(booking.status),
    )
    .sort(
      (a, b) =>
        (a.tanggalPenggunaan?.getTime() || 0) -
        (b.tanggalPenggunaan?.getTime() || 0),
    );

  const recentTransactions = transactions.slice(0, 5);

  const summary = [
    {
      label: "Total Booking",
      value: bookings.length,
      icon: "bx:calendar",
    },
    {
      label: "Booking Aktif",
      value: activeBookings.length,
      icon: "bx:bookmark-alt",
    },
    {
      label: "Menunggu Pembayaran",
      value: transactions.filter(
        (transaction) => transaction.status === "Menunggu Pembayaran",
      ).length,
      icon: "bx:time",
    },
  ];

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          {greeting}, {user?.name || "Pengguna"}
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          {formatTanggal(loadedAt)}
        </p>
      </div>

      {loading ? (
        <p className="text-sm font-medium text-black/50">Memuat dashboard...</p>
      ) : error ? (
        <p className="text-sm font-medium text-red-600">{error}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
            {summary.map((item) => (
              <SummaryCard key={item.label} {...item} />
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-5">
            <section>
              <h3 className="mb-4 text-[16px] font-semibold leading-[1.3] text-black">
                Booking Aktif
              </h3>

              {activeBookings.length === 0 ? (
                <div className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
                  <img
                    src={tiketGagalImage}
                    alt=""
                    className="h-auto w-40 max-w-full"
                  />
                  <p className="mt-4 text-sm font-medium text-black/60">
                    Kamu belum punya tiket aktif
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
                  {activeBookings.map((booking) => (
                    <ActiveTicketCard
                      key={booking.bookingId || booking.id}
                      booking={booking}
                      onShowQr={setQrTarget}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-black/10 bg-white">
              <SectionHeader
                title="Transaksi Terbaru"
                to="/user/riwayat-transaksi"
              />

              {recentTransactions.length === 0 ? (
                <EmptyState
                  icon="reicon:bill-filled"
                  title="Belum ada transaksi."
                  description="Transaksi booking dan Mee Food kamu akan tampil di sini."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[880px] border-collapse">
                    <thead>
                      <tr className="border-y border-black/10">
                        <th scope="col" className={thClass}>
                          Kode Transaksi
                        </th>
                        <th scope="col" className={thClass}>
                          Jenis Transaksi
                        </th>
                        <th scope="col" className={thClass}>
                          Tanggal Transaksi
                        </th>
                        <th scope="col" className={thClass}>
                          Metode Pembayaran
                        </th>
                        <th scope="col" className={thClass}>
                          Total Pembayaran
                        </th>
                        <th scope="col" className={thClass}>
                          Status Pembayaran
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentTransactions.map((transaction) => (
                        <tr
                          key={transaction.id}
                          className="border-b border-black/10 last:border-0"
                        >
                          <td className={`${tdClass} font-semibold`}>
                            {transaction.id}
                          </td>
                          <td className={tdClass}>
                            <JenisBadge jenis={transaction.jenis} />
                          </td>
                          <td className={`${tdClass} text-black/70`}>
                            {formatTanggal(transaction.tanggal)}
                          </td>
                          <td className={`${tdClass} text-black/70`}>
                            {transaction.metode}
                          </td>
                          <td className={`${tdClass} font-semibold`}>
                            {formatRupiah(transaction.total)}
                          </td>
                          <td className={tdClass}>
                            <StatusBadge status={transaction.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </>
      )}

      <QrModal
        booking={qrTarget}
        open={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
      />
    </section>
  );
}
