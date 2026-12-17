import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import QRCode from "react-qr-code";
import { useAuth } from "../../../context/authContext.js";
import TiketGagal from "./TiketGagal.jsx";
import tiketGagalImage from "../../../assets/img/tiket-gagal.png";
import tiketKosongImage from "../../../assets/img/tiket-kosong.png";
import {
  fieldClass,
  FilterSelect,
  tdClass,
  thClass,
} from "../../../components/admin/meeFood/ui.jsx";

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

const STATUS_HISTORY_OPTIONS = [
  "Semua Status",
  "Belum check-in",
  "Check-in",
  "Pending",
  "Selesai",
  "Kadaluwarsa",
  "Gagal",
  "Dibatalkan",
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

function formatRupiah(value) {
  if (value === null || value === undefined || value === "") return "-";
  const angka = Number(value);
  if (Number.isNaN(angka)) return "-";
  return `Rp ${angka.toLocaleString("id-ID")}`;
}

function formatBatasBayar(value) {
  if (!value) return null;
  return `Bayar sebelum ${formatTanggal(value)} ${formatJam(value)} WIB`;
}

function QrCode({ value, available = true }) {
  if (available && value) {
    return (
      <QRCode
        value={value}
        size={60}
        style={{ width: "100%", height: "100%" }}
      />
    );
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
        <Icon
          icon="lucide:x"
          aria-hidden="true"
          className="h-6 w-6 text-red-500 sm:h-8 sm:w-8"
        />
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
      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold leading-none sm:px-4 sm:py-1.5 sm:text-[12px] ${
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
  const [searchHistory, setSearchHistory] = useState("");
  const [statusHistory, setStatusHistory] = useState("Semua Status");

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

  const filteredHistory = useMemo(() => {
    const query = searchHistory.trim().toLowerCase();
    return tickets.filter((ticket) => {
      const matchSearch =
        !query ||
        ticket.room.toLowerCase().includes(query) ||
        ticket.desk.toLowerCase().includes(query) ||
        ticket.id.toLowerCase().includes(query);
      const matchStatus =
        statusHistory === "Semua Status" || ticket.status === statusHistory;
      return matchSearch && matchStatus;
    });
  }, [tickets, searchHistory, statusHistory]);

  if (!loading && !error && tickets.length === 0) {
    return <TiketGagal />;
  }

  const activeTickets = tickets.filter(
    (ticket) =>
      ticket.status === "Belum check-in" ||
      ticket.status === "Check-in" ||
      ticket.status === "Pending",
  );

  const historyFiltersActive =
    searchHistory.trim() !== "" || statusHistory !== "Semua Status";

  const resetHistoryFilters = () => {
    setSearchHistory("");
    setStatusHistory("Semua Status");
  };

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
            <div className="mt-4 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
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
            <div className="mt-4 grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2">
              {activeTickets.map((ticket) => {
                const isPending = ticket.status === "Pending";
                const qrAvailable = ticket.paymentStatus === "berhasil";
                const batasBayar = isPending
                  ? formatBatasBayar(ticket.expiresAt)
                  : null;

                return (
                  <div
                    key={ticket.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white transition-colors hover:border-primary/30"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/user/tiket-saya/${ticket.id}`)}
                      className="flex w-full flex-1 cursor-pointer items-stretch gap-3 px-3.5 py-3 text-left sm:gap-4 sm:px-5 sm:py-4"
                    >
                      <div className="flex w-14 shrink-0 items-center justify-center sm:w-16">
                        <div className="h-12 w-12 sm:h-[60px] sm:w-[60px]">
                          <QrCode value={ticket.qrToken} available={qrAvailable} />
                        </div>
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2 sm:gap-3">
                          <div className="min-w-0">
                            <h3 className="m-0 text-[14px] font-semibold leading-[1.3] text-black sm:text-[15px] xl:text-[17px]">
                              {ticket.room}
                            </h3>
                            <p className="mt-0.5 text-[12px] font-medium leading-[1.4] text-black/40 sm:mt-1 sm:text-[13px] xl:text-[14px]">
                              {ticket.desk}
                            </p>
                          </div>

                          <StatusBadge status={ticket.status} />
                        </div>

                        <p className="mt-5 text-right text-[11px] font-medium leading-[1.4] text-black/40 sm:mt-8 sm:text-[12px]">
                          {ticket.date}
                        </p>
                      </div>
                    </button>

                    {isPending && (
                      <div className="flex flex-col gap-2.5 border-t border-black/10 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-5 sm:py-3">
                        <span className="text-[11px] font-medium leading-[1.4] text-black/50 sm:text-[12px]">
                          {batasBayar ||
                            "Selesaikan pembayaran agar QR check-in tersedia."}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/metode-pembayaran?bookingId=${ticket.id}`)
                          }
                          aria-label={`Bayar tiket ${ticket.room} ${ticket.desk}`}
                          className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-deep-purple sm:w-auto sm:px-4"
                        >
                          <Icon icon="lucide:wallet" className="h-3.5 w-3.5" />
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
            <h3 className="m-0 text-[20px] font-semibold leading-[28px] text-[#18181B]">
              Riwayat Tiket
            </h3>

            <div className="mt-4 overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="flex flex-col gap-3 border-b border-black/10 p-5 xl:flex-row xl:items-center xl:justify-between">
                <div className="relative w-full xl:max-w-none xl:flex-1">
                  <Icon
                    icon="lucide:search"
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
                  />
                  <input
                    type="text"
                    value={searchHistory}
                    onChange={(event) => setSearchHistory(event.target.value)}
                    placeholder="Cari tiket atau nomor meja..."
                    aria-label="Cari tiket atau nomor meja"
                    className={`${fieldClass} pl-9`}
                  />
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <FilterSelect
                    value={statusHistory}
                    onChange={setStatusHistory}
                    label="Filter status tiket"
                    className="w-full sm:w-44"
                  >
                    {STATUS_HISTORY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </FilterSelect>

                  <button
                    type="button"
                    onClick={resetHistoryFilters}
                    disabled={!historyFiltersActive}
                    aria-label="Reset filter"
                    title="Reset filter"
                    className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center self-start rounded-lg border border-black/15 text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70 sm:self-auto"
                  >
                    <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="m-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
                  <img
                    src={tiketKosongImage}
                    alt=""
                    className="h-auto w-40 max-w-full"
                  />
                  <p className="mt-4 text-sm font-medium text-black/60">
                    Tiket tidak ditemukan
                  </p>
                </div>
              ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse">
                  <thead>
                    <tr className="border-b border-black/10 bg-black/[0.015]">
                      <th scope="col" className={thClass}>
                        Tiket
                      </th>
                      <th scope="col" className={thClass}>
                        Tanggal
                      </th>
                      <th scope="col" className={thClass}>
                        Total Harga
                      </th>
                      <th scope="col" className={thClass}>
                        Status
                      </th>
                      <th scope="col" className={thClass}>
                        Nomor Meja/Ruangan
                      </th>
                      <th scope="col" className={`${thClass} text-right`}>
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.map((ticket) => (
                      <tr
                        key={`history-${ticket.id}`}
                        className="border-b border-black/10 last:border-0"
                      >
                        <td className={tdClass}>{ticket.room}</td>
                        <td className={tdClass}>{ticket.date}</td>
                        <td className={tdClass}>{formatRupiah(ticket.amount)}</td>
                        <td className={tdClass}>
                          <StatusBadge status={ticket.status} />
                        </td>
                        <td className={`${tdClass} text-black/70`}>{ticket.desk}</td>
                        <td className={`${tdClass} text-right`}>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/user/tiket-saya/${ticket.id}`)
                            }
                            aria-label={`Lihat detail tiket ${ticket.room} ${ticket.desk}`}
                            title={`Lihat detail tiket ${ticket.room} ${ticket.desk}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                          >
                            <Icon icon="lucide:eye" className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              )}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
