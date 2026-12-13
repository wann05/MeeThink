import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import { useAuth } from "../../../context/authContext.js";
import TiketGagal from "./TiketGagal.jsx";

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

const BADGE_STYLES = {
  "Belum check-in": "bg-light-purple text-white",
  "Check-in": "bg-light-purple text-white",
  Pending: "bg-amber-50 text-amber-700",
  Selesai: "bg-black/5 text-black/40",
  Kadaluwarsa: "bg-red-50 text-red-600",
  Gagal: "bg-red-50 text-red-600",
  Dibatalkan: "bg-black/5 text-black/60",
};

function formatTanggal(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  return `${day} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
}

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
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

function mapTicket(row) {
  return {
    id: String(row?.id ?? ""),
    room: row?.roomName || row?.jenisName || "Ruangan",
    desk: row?.nomorUnit || "-",
    status: labelStatusTiket(row),
    ticketStatus: row?.ticketStatus || row?.status || "",
    paymentStatus: row?.paymentStatus || null,
    date: formatTanggal(row?.startAt),
    qrToken: row?.qrToken || "",
    expiresAt: row?.expiresAt || null,
    amount:
      row?.grossAmount ?? row?.amount ?? null,
  };
}

function formatJam(value) {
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

function formatBatasBayar(value) {
  if (!value) return null;
  return `Bayar sebelum ${formatTanggal(value)} ${formatJam(value)} WIB`;
}

function QrCode({ value, available = true }) {
  if (available && value) {
    return <QRCode value={value} size={60} />;
  }

  // QR check-in baru tersedia setelah pembayaran berhasil.
  if (!available) {
    return (
      <span
        role="img"
        aria-label="QR belum tersedia"
        title="QR belum tersedia"
        className="flex h-full w-full items-center justify-center"
      >
        <Icon icon="lucide:x" aria-hidden="true" className="h-8 w-8 text-red-500" />
      </span>
    );
  }

  return (
    <Icon
      icon="carbon:qr-code"
      aria-hidden="true"
      className="h-full w-full text-black"
    />
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`shrink-0 rounded-full px-4 py-1.5 text-[12px] font-semibold leading-none ${
        BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

export default function TiketSaya() {
  const navigate = useNavigate();
  const { user, loading: authLoading, authFetch } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return undefined;

    let active = true;

    async function loadTickets() {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const response = await authFetch("/reservasi");
        const data = Array.isArray(response?.data) ? response.data : [];
        if (active) setTickets(data.map(mapTicket));
      } catch (err) {
        if (active) setError(err?.message || "Gagal memuat tiket.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTickets();

    return () => {
      active = false;
    };
  }, [user, authLoading, authFetch]);

  if (!loading && !error && tickets.length === 0) {
    return <TiketGagal />;
  }

  const activeTickets = tickets.filter(
    (ticket) =>
      ticket.status === "Belum check-in" ||
      ticket.status === "Check-in" ||
      ticket.status === "Pending",
  );

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Lihat Tiketmu
        </h2>
        <p className="mt-2 text-sm leading-[1.5] text-black/50 font-medium">
          Temukan tiket aktifmu di sini dan gunakan untuk check-in saat tiba di
          meeThink
        </p>
      </div>

      {loading ? (
        <p className="text-sm font-medium text-black/50">Memuat tiket...</p>
      ) : error ? (
        <p className="text-sm font-medium text-red-600">{error}</p>
      ) : (
        <>
          <h3 className="m-0 text-[16px] font-semibold leading-[1.3] text-black">
            Tiket Aktif
          </h3>

          {activeTickets.length === 0 ? (
            <div className="mt-4 flex max-w-[500px] flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-8 text-center">
              <Icon icon="lucide:ticket" className="h-8 w-8 text-black/30" />
              <p className="mt-3 text-[15px] font-semibold text-black">
                Tidak ada tiket aktif
              </p>
              <p className="mt-1 text-[13px] font-medium text-black/50">
                Tiket yang belum check-in, sudah check-in, atau menunggu
                pembayaran akan tampil di sini.
              </p>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
              {activeTickets.map((ticket) => {
                const isPending = ticket.status === "Pending";
                const qrAvailable = ticket.paymentStatus === "berhasil";
                const batasBayar = isPending
                  ? formatBatasBayar(ticket.expiresAt)
                  : null;

                return (
                  <div
                    key={ticket.id}
                    className="flex w-full flex-col overflow-hidden rounded-xl border border-black/10 bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/user/tiket-saya/${ticket.id}`)}
                      className="flex min-h-23 w-full cursor-pointer items-stretch px-5 py-2 text-left"
                    >
                      <div className="flex w-20 shrink-0 items-center justify-center">
                        <div className="h-15 w-auto">
                          <QrCode value={ticket.qrToken} available={qrAvailable} />
                        </div>
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-center border-black/10">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <h3 className="m-0 text-[20px] font-semibold leading-[1.3] text-black">
                              {ticket.room}
                            </h3>
                            <p className="mt-1 text-[16px] font-medium leading-[1.4] text-black/40">
                              {ticket.desk}
                            </p>
                          </div>

                          <StatusBadge status={ticket.status} />
                        </div>

                        <p className="mt-10 text-right text-[13px] font-medium leading-[1.4] text-black/40">
                          {ticket.date}
                        </p>
                      </div>
                    </button>

                    {isPending && (
                      <div className="flex items-center justify-between gap-3 border-t border-black/10 px-5 py-3">
                        <span className="min-w-0 text-[12px] font-medium leading-[1.4] text-black/50">
                          {batasBayar ||
                            "Selesaikan pembayaran agar QR check-in tersedia."}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/metode-pembayaran?bookingId=${ticket.id}`)
                          }
                          aria-label={`Bayar tiket ${ticket.room} ${ticket.desk}`}
                          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-deep-purple"
                        >
                          <Icon icon="lucide:wallet" className="h-4 w-4" />
                          Bayar Sekarang
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <section className="mt-10">
            <h3 className="m-0 text-[16px] font-semibold leading-[1.3] text-black">
              Riwayat Tiket
            </h3>
            <p className="mt-1 text-sm font-medium leading-[1.5] text-black/50">
              Seluruh transaksi tiket yang pernah kamu buat, dalam status apa pun
            </p>

            <div className="mt-4 divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 bg-white">
              {tickets.map((ticket) => (
                <button
                  key={`history-${ticket.id}`}
                  type="button"
                  onClick={() => navigate(`/user/tiket-saya/${ticket.id}`)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-black/[0.015]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-semibold text-black">
                      {ticket.room} • {ticket.desk}
                    </span>
                    <span className="mt-0.5 block text-[13px] font-medium text-black/40">
                      {ticket.date}
                    </span>
                  </span>
                  <StatusBadge status={ticket.status} />
                </button>
              ))}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
