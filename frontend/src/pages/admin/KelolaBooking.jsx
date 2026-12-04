import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";

const STATUS_OPTIONS = [
  "Semua Status",
  "Belum Check-in",
  "Check-in",
  "Selesai",
  "Kadaluwarsa",
];

const KATEGORI_OPTIONS = [
  "Individual Desk",
  "Group Desk",
  "Study Room",
  "Discussion Room",
  "Meeting Room",
  "Conference Room",
  "Workshop Room",
  "Collaborate Room",
];

const STATUS_BADGE_STYLES = {
  "Belum Check-in": "bg-amber-50 text-amber-700",
  "Check-in": "bg-primary/10 text-primary",
  Selesai: "bg-emerald-50 text-emerald-700",
  Kadaluwarsa: "bg-red-50 text-red-600",
};

const PER_PAGE = 10;

const fieldClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black placeholder:font-normal placeholder:text-black/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";

const pad = (value) => String(value).padStart(2, "0");

function bookingCode(date, seq) {
  return `MT-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(
    date.getDate(),
  )}-${String(seq).padStart(3, "0")}`;
}

function addDays(base, days) {
  const date = new Date(base);
  date.setDate(date.getDate() + days);
  return date;
}

function addHours(base, hours) {
  return new Date(base.getTime() + hours * 3600000);
}

function addMinutes(base, minutes) {
  return new Date(base.getTime() + minutes * 60000);
}

function at(dayOffset, hour) {
  const date = addDays(loadedAt, dayOffset);
  date.setHours(hour, 0, 0, 0);
  return date;
}

function range(dayOffset, hour, duration) {
  const mulai = at(dayOffset, hour);
  return [mulai, addHours(mulai, duration)];
}

function makeBooking(seq, mulai, selesai, data) {
  return {
    id: bookingCode(mulai, seq),
    mulai,
    selesai,
    ...data,
  };
}

const loadedAt = new Date();
const currentHourStart = new Date(loadedAt);
currentHourStart.setMinutes(0, 0, 0);

const ongoingStart = addHours(currentHourStart, -1);
const ongoingEnd = addHours(currentHourStart, 1);
const upcomingStart = addHours(currentHourStart, 1);
const upcomingEnd = addHours(currentHourStart, 3);
const endedStart = addHours(currentHourStart, -3);
const endedEnd = addHours(currentHourStart, -1);

const INITIAL_BOOKINGS = [
  makeBooking(1, ongoingStart, ongoingEnd, {
    nama: "Nadia Putri",
    email: "nadia.putri@email.com",
    ruangan: "Meeting Room A",
    kategori: "Meeting Room",
    total: 200000,
    metodePembayaran: "Transfer Bank",
    statusPembayaran: "Lunas",
    checkInAt: addMinutes(ongoingStart, 5),
  }),
  makeBooking(2, upcomingStart, upcomingEnd, {
    nama: "Rizky Pratama",
    email: "rizky.pratama@email.com",
    ruangan: "Individual Desk B12",
    kategori: "Individual Desk",
    total: 20000,
    metodePembayaran: "QRIS",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
  makeBooking(3, endedStart, endedEnd, {
    nama: "Salsabila Rahma",
    email: "salsabila.rahma@email.com",
    ruangan: "Study Room C",
    kategori: "Study Room",
    total: 70000,
    metodePembayaran: "E-Wallet",
    statusPembayaran: "Lunas",
    checkInAt: addMinutes(endedStart, 8),
  }),
  makeBooking(4, endedStart, endedEnd, {
    nama: "Bagas Saputra",
    email: "bagas.saputra@email.com",
    ruangan: "Discussion Room",
    kategori: "Discussion Room",
    total: 120000,
    metodePembayaran: "Transfer Bank",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
  makeBooking(5, ...range(2, 10, 2), {
    nama: "Alya Nabila",
    email: "alya.nabila@email.com",
    ruangan: "Conference Room B",
    kategori: "Conference Room",
    total: 400000,
    metodePembayaran: "Virtual Account",
    statusPembayaran: "Menunggu",
    checkInAt: null,
  }),
  makeBooking(6, ...range(5, 13, 4), {
    nama: "Fajar Nugroho",
    email: "fajar.nugroho@email.com",
    ruangan: "Workshop Room A",
    kategori: "Workshop Room",
    total: 1000000,
    metodePembayaran: "Transfer Bank",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
  makeBooking(7, ...range(-1, 10, 2), {
    nama: "Citra Dewi",
    email: "citra.dewi@email.com",
    ruangan: "Meeting Room B",
    kategori: "Meeting Room",
    total: 200000,
    metodePembayaran: "QRIS",
    statusPembayaran: "Lunas",
    checkInAt: at(-1, 10),
  }),
  makeBooking(8, ...range(-1, 8, 1), {
    nama: "Dimas Prakoso",
    email: "dimas.prakoso@email.com",
    ruangan: "Individual Desk A1",
    kategori: "Individual Desk",
    total: 10000,
    metodePembayaran: "E-Wallet",
    statusPembayaran: "Lunas",
    checkInAt: at(-1, 8),
  }),
  makeBooking(9, ...range(-3, 15, 3), {
    nama: "Intan Permata",
    email: "intan.permata@email.com",
    ruangan: "Study Room A",
    kategori: "Study Room",
    total: 105000,
    metodePembayaran: "Transfer Bank",
    statusPembayaran: "Lunas",
    checkInAt: at(-3, 15),
  }),
  makeBooking(10, ...range(-6, 11, 2), {
    nama: "Yoga Pratama",
    email: "yoga.pratama@email.com",
    ruangan: "Discussion Room B",
    kategori: "Discussion Room",
    total: 120000,
    metodePembayaran: "Virtual Account",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
  makeBooking(11, ...range(-10, 9, 4), {
    nama: "Maya Sari",
    email: "maya.sari@email.com",
    ruangan: "Conference Room A",
    kategori: "Conference Room",
    total: 800000,
    metodePembayaran: "Transfer Bank",
    statusPembayaran: "Lunas",
    checkInAt: at(-10, 9),
  }),
  makeBooking(12, ...range(-15, 13, 2), {
    nama: "Andi Wijaya",
    email: "andi.wijaya@email.com",
    ruangan: "Group Desk 1",
    kategori: "Group Desk",
    total: 80000,
    metodePembayaran: "QRIS",
    statusPembayaran: "Lunas",
    checkInAt: at(-15, 13),
  }),
  makeBooking(13, ...range(-20, 10, 2), {
    nama: "Putri Anggraini",
    email: "putri.anggraini@email.com",
    ruangan: "Meeting Room C",
    kategori: "Meeting Room",
    total: 200000,
    metodePembayaran: "E-Wallet",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
  makeBooking(14, ...range(-45, 9, 5), {
    nama: "Hendra Gunawan",
    email: "hendra.gunawan@email.com",
    ruangan: "Workshop Room B",
    kategori: "Workshop Room",
    total: 1250000,
    metodePembayaran: "Transfer Bank",
    statusPembayaran: "Lunas",
    checkInAt: at(-45, 9),
  }),
  makeBooking(15, ...range(-50, 14, 3), {
    nama: "Lestari Wulandari",
    email: "lestari.wulandari@email.com",
    ruangan: "Collaborate Room",
    kategori: "Collaborate Room",
    total: 300000,
    metodePembayaran: "Virtual Account",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
  makeBooking(16, ...range(0, 11, 1), {
    nama: "Reza Maulana",
    email: "reza.maulana@email.com",
    ruangan: "Group Desk 2",
    kategori: "Group Desk",
    total: 40000,
    metodePembayaran: "QRIS",
    statusPembayaran: "Lunas",
    checkInAt: null,
  }),
];

function getTicketStatus(ticket, reference) {
  const hasEnded = ticket.selesai.getTime() < reference.getTime();
  if (ticket.checkInAt) return hasEnded ? "Selesai" : "Check-in";
  return hasEnded ? "Kadaluwarsa" : "Belum Check-in";
}

function formatDate(date) {
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDateTime(date) {
  return `${formatDate(date)} • ${formatTime(date)}`;
}

function formatDuration(mulai, selesai) {
  const hours = (selesai.getTime() - mulai.getTime()) / 3600000;
  return Number.isInteger(hours)
    ? `${hours} jam`
    : `${hours.toFixed(1).replace(".", ",")} jam`;
}

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function TicketStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        STATUS_BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium leading-[1.4] text-black/50">
          {label}
        </p>
        <Icon icon={icon} aria-hidden="true" className="h-5 w-5 text-primary" />
      </div>
      <p className="m-0 mt-4 whitespace-nowrap text-[26px] font-bold leading-none tracking-tight text-black">
        {value}
      </p>
    </article>
  );
}

function FilterSelect({ value, onChange, label, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className={`${fieldClass} cursor-pointer appearance-none pr-9`}
      >
        {children}
      </select>
      <Icon
        icon="lucide:chevron-down"
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
      />
    </div>
  );
}

function AdminModal({
  open,
  title,
  description,
  onClose,
  width = "max-w-2xl",
  children,
}) {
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

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`my-auto flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-2xl border border-black/10 bg-white`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-6">
          <div>
            <h3 className="m-0 text-[17px] font-bold leading-[1.3] text-black">
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-[13px] font-medium leading-[1.5] text-black/50">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex shrink-0 items-center justify-center rounded-lg p-1.5 text-black/40 transition-colors hover:bg-black/5 hover:text-black"
          >
            <Icon icon="lucide:x" className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function QrScannerModal({ onClose }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const startCamera = async () => {
      try {
        await Promise.resolve();
        if (!navigator.mediaDevices?.getUserMedia) {
          throw Object.assign(new Error("unsupported"), {
            name: "NotSupportedError",
          });
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        setState("ready");
      } catch (err) {
        if (cancelled) return;
        setState("error");
        if (err?.name === "NotAllowedError") {
          setError(
            "Akses kamera ditolak. Izinkan akses kamera pada browser lalu coba lagi.",
          );
        } else if (err?.name === "NotSupportedError") {
          setError("Perangkat ini tidak mendukung akses kamera.");
        } else {
          setError(
            "Kamera tidak dapat diakses. Pastikan kamera tidak sedang dipakai aplikasi lain.",
          );
        }
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      const stream = streamRef.current;
      if (stream) stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [attempt]);

  const handleRetry = () => {
    setState("loading");
    setError("");
    setAttempt((current) => current + 1);
  };

  return (
    <AdminModal
      open
      width="max-w-md"
      title="Check-in QR"
      description="Pindai QR Code tiket pengguna"
      onClose={onClose}
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-black/10 bg-black">
          <video
            ref={videoRef}
            muted
            playsInline
            className="h-full w-full object-cover"
          />

          {state === "ready" && (
            <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-white/70" />
          )}

          {state !== "ready" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/85 px-6 text-center text-white">
              {state === "loading" ? (
                <>
                  <Icon
                    icon="lucide:loader-circle"
                    className="h-7 w-7 animate-spin"
                  />
                  <p className="text-[13px] font-medium">
                    Meminta izin dan menyalakan kamera...
                  </p>
                </>
              ) : (
                <>
                  <Icon icon="lucide:camera-off" className="h-7 w-7" />
                  <p className="text-[13px] font-medium leading-[1.5]">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3 py-1.5 text-[12px] font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
                    Coba Lagi
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-[13px] font-medium leading-[1.5] text-black/50">
          Arahkan QR Code tiket ke area kamera. Pencocokan tiket akan
          diimplementasikan pada tahap berikutnya.
        </p>
      </div>

      <div className="flex justify-end border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5"
        >
          Tutup Kamera
        </button>
      </div>
    </AdminModal>
  );
}

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold text-black/40">{label}</dt>
      <dd className="mt-1 text-[14px] font-semibold text-black">{children}</dd>
    </div>
  );
}

function BookingDetail({ ticket, onClose }) {
  return (
    <AdminModal
      open
      title="Detail Booking"
      description={ticket.id}
      onClose={onClose}
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold text-black/40">
              Kode Booking
            </p>
            <p className="mt-1 text-[16px] font-bold text-black">{ticket.id}</p>
          </div>
          <TicketStatusBadge status={ticket.status} />
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-black/10 pt-5 sm:grid-cols-2">
          <DetailItem label="Nama Pengguna">{ticket.nama}</DetailItem>
          <DetailItem label="Email Pengguna">{ticket.email}</DetailItem>
          <DetailItem label="Nama Ruangan">{ticket.ruangan}</DetailItem>
          <DetailItem label="Kategori Ruangan">{ticket.kategori}</DetailItem>
          <DetailItem label="Tanggal Booking">
            {formatDate(ticket.mulai)}
          </DetailItem>
          <DetailItem label="Durasi Penggunaan">
            {formatDuration(ticket.mulai, ticket.selesai)}
          </DetailItem>
          <DetailItem label="Waktu Mulai">
            {formatTime(ticket.mulai)}
          </DetailItem>
          <DetailItem label="Waktu Selesai">
            {formatTime(ticket.selesai)}
          </DetailItem>
          <DetailItem label="Total Pembayaran">
            {formatRupiah(ticket.total)}
          </DetailItem>
          <DetailItem label="Metode Pembayaran">
            {ticket.metodePembayaran}
          </DetailItem>
          <DetailItem label="Status Pembayaran">
            {ticket.statusPembayaran}
          </DetailItem>
          <DetailItem label="Status Tiket">
            <TicketStatusBadge status={ticket.status} />
          </DetailItem>
          {ticket.checkInAt && (
            <DetailItem label="Waktu Check-in">
              {formatDateTime(ticket.checkInAt)}
            </DetailItem>
          )}
        </dl>
      </div>

      <div className="flex justify-end border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5"
        >
          Tutup
        </button>
      </div>
    </AdminModal>
  );
}

function CheckInDialog({ ticket, onConfirm, onCancel }) {
  return (
    <AdminModal
      open
      width="max-w-lg"
      title="Konfirmasi Check-in"
      description="Check-in manual tanpa memindai QR Code"
      onClose={onCancel}
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
          <Icon
            icon="lucide:user-check"
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
          />
          <div className="text-[14px] font-medium leading-[1.6] text-black/70">
            <p>
              Lakukan check-in untuk booking{" "}
              <span className="font-bold text-black">{ticket.id}</span>?
            </p>
            <p className="mt-1">
              Nama pengguna:{" "}
              <span className="font-bold text-black">{ticket.nama}</span>
            </p>
          </div>
        </div>
        <p className="mt-3 text-[13px] font-medium leading-[1.5] text-black/50">
          Waktu check-in akan dicatat otomatis setelah konfirmasi.
        </p>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-black/10 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
        >
          <Icon icon="lucide:user-check" className="h-4 w-4" />
          Konfirmasi Check-in
        </button>
      </div>
    </AdminModal>
  );
}

export default function KelolaBooking() {
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [now, setNow] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua Status");
  const [kategori, setKategori] = useState("Semua Kategori");
  const [page, setPage] = useState(1);

  const [qrOpen, setQrOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState(null);
  const [checkInTarget, setCheckInTarget] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const stats = useMemo(() => {
    let today = 0;
    let thisMonth = 0;
    bookings.forEach((ticket) => {
      if (isSameDay(ticket.mulai, now)) today += 1;
      if (isSameMonth(ticket.mulai, now)) thisMonth += 1;
    });
    return { today, thisMonth };
  }, [bookings, now]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings
      .map((ticket) => ({
        ...ticket,
        status: getTicketStatus(ticket, now),
      }))
      .filter((ticket) => {
        const matchSearch =
          !query ||
          ticket.id.toLowerCase().includes(query) ||
          ticket.nama.toLowerCase().includes(query);
        const matchStatus =
          status === "Semua Status" || ticket.status === status;
        const matchKategori =
          kategori === "Semua Kategori" || ticket.kategori === kategori;
        return matchSearch && matchStatus && matchKategori;
      })
      .sort((a, b) => b.mulai.getTime() - a.mulai.getTime());
  }, [bookings, search, status, kategori, now]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PER_PAGE;
  const visibleRows = rows.slice(startIndex, startIndex + PER_PAGE);

  const resetFilters = () => {
    setSearch("");
    setStatus("Semua Status");
    setKategori("Semua Kategori");
    setPage(1);
  };

  const handleConfirmCheckIn = () => {
    if (!checkInTarget) return;
    const checkInAt = new Date();
    setBookings((current) =>
      current.map((ticket) =>
        ticket.id === checkInTarget.id ? { ...ticket, checkInAt } : ticket,
      ),
    );
    setNow(checkInAt);
    setCheckInTarget(null);
  };

  const filtersActive =
    search.trim() !== "" ||
    status !== "Semua Status" ||
    kategori !== "Semua Kategori";

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
            Kelola Booking
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
            Pantau booking, riwayat tiket, dan check-in pengguna meeThink
          </p>
        </div>
        <button
          type="button"
          onClick={() => setQrOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
        >
          <Icon icon="lucide:scan-line" className="h-4 w-4" />
          Check-in QR
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <StatCard
          label="Total Booking Hari Ini"
          value={stats.today}
          icon="lucide:calendar-check"
        />
        <StatCard
          label="Total Booking Bulan Ini"
          value={stats.thisMonth}
          icon="lucide:calendar-days"
        />
      </div>

      <section className="mt-6 rounded-xl border border-black/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-black/10 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-xs">
            <Icon
              icon="lucide:search"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari kode booking atau nama..."
              aria-label="Cari kode booking atau nama pengguna"
              className={`${fieldClass} pl-9`}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <FilterSelect
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              label="Filter status tiket"
              className="w-full sm:w-44"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>

            <FilterSelect
              value={kategori}
              onChange={(value) => {
                setKategori(value);
                setPage(1);
              }}
              label="Filter kategori ruangan"
              className="w-full sm:w-48"
            >
              <option value="Semua Kategori">Semua Kategori</option>
              {KATEGORI_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>

            <button
              type="button"
              onClick={resetFilters}
              disabled={!filtersActive}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70"
            >
              <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.03]">
              <Icon icon="lucide:search-x" className="h-6 w-6 text-black/30" />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Booking tidak ditemukan
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              Coba ubah kata kunci pencarian atau filter yang dipilih.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-black/[0.015]">
                    <th scope="col" className={thClass}>
                      Kode Booking
                    </th>
                    <th scope="col" className={thClass}>
                      Nama Pengguna
                    </th>
                    <th scope="col" className={thClass}>
                      Nama Ruangan
                    </th>
                    <th scope="col" className={thClass}>
                      Tanggal Booking
                    </th>
                    <th scope="col" className={thClass}>
                      Waktu Penggunaan
                    </th>
                    <th scope="col" className={thClass}>
                      Durasi
                    </th>
                    <th scope="col" className={thClass}>
                      Status Tiket
                    </th>
                    <th scope="col" className={`${thClass} text-right`}>
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const canCheckIn = row.status === "Belum Check-in";
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-black/10 last:border-0"
                      >
                        <td className={tdClass}>
                          <button
                            type="button"
                            onClick={() => setDetailTarget(row)}
                            className="font-semibold text-primary hover:underline"
                          >
                            {row.id}
                          </button>
                        </td>
                        <td className={tdClass}>{row.nama}</td>
                        <td className={`${tdClass} text-black/70`}>
                          {row.ruangan}
                        </td>
                        <td className={tdClass}>{formatDate(row.mulai)}</td>
                        <td className={`${tdClass} text-black/70`}>
                          {formatTime(row.mulai)} - {formatTime(row.selesai)}
                        </td>
                        <td className={`${tdClass} text-black/70`}>
                          {formatDuration(row.mulai, row.selesai)}
                        </td>
                        <td className={tdClass}>
                          <TicketStatusBadge status={row.status} />
                        </td>
                        <td className={`${tdClass} text-right`}>
                          <button
                            type="button"
                            onClick={() => setCheckInTarget(row)}
                            disabled={!canCheckIn}
                            title={
                              canCheckIn
                                ? `Check-in manual ${row.id}`
                                : "Check-in hanya untuk tiket Belum Check-in"
                            }
                            aria-label={`Check-in manual ${row.id}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:bg-transparent disabled:hover:text-black/50"
                          >
                            <Icon
                              icon="lucide:user-check"
                              className="h-4 w-4"
                            />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-black/10 px-5 py-3.5 sm:flex-row">
              <p className="text-[13px] font-medium text-black/50">
                Menampilkan {startIndex + 1}–
                {Math.min(startIndex + PER_PAGE, rows.length)} dari {rows.length}{" "}
                booking
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={currentPage === 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="lucide:chevron-left" className="h-4 w-4" />
                </button>
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    aria-current={
                      pageNumber === currentPage ? "page" : undefined
                    }
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-semibold transition-colors ${
                      pageNumber === currentPage
                        ? "bg-primary text-white"
                        : "border border-black/10 text-black/60 hover:border-primary/30 hover:text-primary"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Halaman berikutnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="lucide:chevron-right" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {qrOpen && <QrScannerModal onClose={() => setQrOpen(false)} />}

      {detailTarget && (
        <BookingDetail
          ticket={detailTarget}
          onClose={() => setDetailTarget(null)}
        />
      )}

      {checkInTarget && (
        <CheckInDialog
          ticket={checkInTarget}
          onConfirm={handleConfirmCheckIn}
          onCancel={() => setCheckInTarget(null)}
        />
      )}
    </section>
  );
}
