import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import jsQR from "jsqr";
import { useAuth } from "../../context/authContext.js";
import FilterSelect from "../../components/cummon/DropdownSelect.jsx";
import tiketKosongImage from "../../assets/img/tiket-kosong.png";
import {
  usePopupTransition,
  useRetainedValue,
} from "../../utils/usePopupTransition.js";
import checkInImage from "../../assets/img/check-in.png";

const STATUS_OPTIONS = [
  "Semua Status",
  "Pending",
  "Belum Check-in",
  "Check-in",
  "Selesai",
  "Kadaluwarsa",
];

const STATUS_BADGE_STYLES = {
  Pending: "bg-black/5 text-black/60",
  "Belum Check-in": "bg-amber-50 text-amber-700",
  "Check-in": "bg-primary/10 text-primary",
  Selesai: "bg-emerald-50 text-emerald-700",
  Kadaluwarsa: "bg-red-50 text-red-600",
};

const PER_PAGE = 10;

const fieldClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black placeholder:font-normal placeholder:text-black/30 focus:border-primary focus:outline-none focus:ring-2 focus-primary/20";

const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";

const pad = (value) => String(value).padStart(2, "0");

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function mapBooking(row) {
  return {
    id: row?.bookingCode || String(row?.id ?? ""),
    bookingId: String(row?.id ?? ""),
    nama: row?.nama || "-",
    email: row?.email || "-",
    ruangan: row?.ruangan || "-",
    kategori: row?.kategori || "-",
    mulai: toDate(row?.mulai),
    selesai: toDate(row?.selesai),
    total: Number(row?.total) || 0,
    metodePembayaran: row?.metodePembayaran || "-",
    statusPembayaran: row?.statusPembayaran || "-",
    paymentStatus: row?.paymentStatus || null,
    ticketStatus: row?.ticketStatus || row?.status || "",
    checkInAt: toDate(row?.checkInAt),
  };
}

function getTicketStatus(ticket) {
  if (ticket.ticketStatus === "check_in") {
    return ticket.selesai && ticket.selesai.getTime() < Date.now()
      ? "Selesai"
      : "Check-in";
  }
  if (ticket.ticketStatus === "selesai") return "Selesai";
  if (ticket.ticketStatus === "kadaluwarsa") return "Kadaluwarsa";
  if (ticket.ticketStatus === "pending") return "Pending";

  return ticket.selesai && ticket.selesai.getTime() < Date.now()
    ? "Kadaluwarsa"
    : "Belum Check-in";
}

function formatDate(date) {
  if (!date) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(date) {
  if (!date) return "-";
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDateTime(date) {
  if (!date) return "-";
  return `${formatDate(date)} • ${formatTime(date)}`;
}

function formatDuration(mulai, selesai) {
  if (!mulai || !selesai) return "-";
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
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a, b) {
  return a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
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

function AdminModal({
  open,
  title,
  description,
  onClose,
  width = "max-w-2xl",
  children,
}) {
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

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 transition-opacity duration-200 sm:items-center sm:p-6 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`my-auto flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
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

function QrScannerModal({ open = true, onClose, onScan }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const processedRef = useRef(false);
  const onScanRef = useRef(onScan);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState("loading");
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    if (!open) return undefined;

    let cancelled = false;
    let intervalId = null;

    const prosesFrame = async () => {
      if (processedRef.current) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2 || !video.videoWidth || !video.videoHeight) {
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });
      if (!code?.data) return;

      processedRef.current = true;
      setState("processing");
      setError("");

      try {
        const booking = await onScanRef.current(code.data.trim());
        if (cancelled) return;
        setSuccessInfo(booking);
        setState("success");
      } catch (err) {
        if (cancelled) return;
        setState("error");
        setError(err?.message || "QR tidak valid.");
      }
    };

    const startCamera = async () => {
      try {
        await Promise.resolve();
        processedRef.current = false;
        setSuccessInfo(null);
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
        intervalId = setInterval(prosesFrame, 250);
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
      if (intervalId) clearInterval(intervalId);
      const stream = streamRef.current;
      if (stream) stream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [attempt, open]);

  const handleRetry = () => {
    processedRef.current = false;
    setSuccessInfo(null);
    setState("loading");
    setError("");
    setAttempt((current) => current + 1);
  };

  useEffect(() => {
    if (!open || state !== "success") return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, state, onClose]);

  const { mounted: successMounted, visible: successVisible } =
    usePopupTransition(open && state === "success");

  if (state === "success" && successMounted) {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
          successVisible ? "opacity-100" : "opacity-0"
        }`}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Check-in Berhasil"
          className={`relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-center transition-all duration-200 ${
            successVisible
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-2 scale-[.98] opacity-0"
          }`}
        >
          <img
            src={checkInImage}
            alt=""
            draggable="false"
            className="mx-auto h-auto w-48"
          />
          <h2 className="m-0 mt-2 text-xl font-bold leading-[1.3] tracking-tight text-black">
            Check-in Berhasil
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.6] text-black/50">
            Check-in berhasil untuk{" "}
            <span className="font-bold text-black">
              {successInfo?.bookingCode || successInfo?.id || "tiket ini"}
            </span>
            {successInfo?.nama ? ` atas nama ${successInfo.nama}` : ""}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminModal
      open={open}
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
          <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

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
              ) : state === "processing" ? (
                <>
                  <Icon
                    icon="lucide:loader-circle"
                    className="h-7 w-7 animate-spin"
                  />
                  <p className="text-[13px] font-medium">
                    Memeriksa tiket...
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
          Arahkan QR Code tiket ke area kamera. Tiket yang valid akan langsung
          check-in.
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

function BookingDetail({ ticket: ticketInput, open = true, onClose }) {
  const ticket = useRetainedValue(ticketInput);
  if (!ticket) return null;

  return (
    <AdminModal
      open={open}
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

function CheckInDialog({
  ticket: ticketInput,
  open = true,
  onConfirm,
  onCancel,
  loading = false,
  error = "",
}) {
  const ticket = useRetainedValue(ticketInput);
  if (!ticket) return null;

  return (
    <AdminModal
      open={open}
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
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[13px] font-medium text-red-600">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-black/10 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon icon="lucide:user-check" className="h-4 w-4" />
          {loading ? "Memproses..." : "Konfirmasi Check-in"}
        </button>
      </div>
    </AdminModal>
  );
}

export default function KelolaBooking() {
  const { authFetch } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [now, setNow] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua Status");
  const [kategori, setKategori] = useState("Semua Kategori");
  const [page, setPage] = useState(1);

  const [qrOpen, setQrOpen] = useState(false);
  const [qrSession, setQrSession] = useState(0);
  const [detailTarget, setDetailTarget] = useState(null);
  const [checkInTarget, setCheckInTarget] = useState(null);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [checkInError, setCheckInError] = useState("");

  const fetchBookings = useCallback(async () => {
    const response = await authFetch("/admin/booking");
    const data = Array.isArray(response?.data) ? response.data : [];
    return data.map(mapBooking);
  }, [authFetch]);

  const loadBookings = useCallback(async () => {
    try {
      setBookings(await fetchBookings());
      setBookingsError("");
    } catch (err) {
      setBookingsError(err?.message || "Gagal memuat booking.");
    } finally {
      setLoadingBookings(false);
    }
  }, [fetchBookings]);

  useEffect(() => {
    let active = true;

    async function muatBooking() {
      try {
        const data = await fetchBookings();
        if (!active) return;
        setBookings(data);
        setBookingsError("");
      } catch (err) {
        if (active) setBookingsError(err?.message || "Gagal memuat booking.");
      } finally {
        if (active) setLoadingBookings(false);
      }
    }

    muatBooking();

    return () => {
      active = false;
    };
  }, [fetchBookings]);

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

  const kategoriOptions = useMemo(() => {
    const values = [
      ...new Set(
        bookings
          .map((ticket) => ticket.kategori)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b)),
      ),
    ];
    return values;
  }, [bookings]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookings
      .map((ticket) => ({
        ...ticket,
        status: getTicketStatus(ticket),
      }))
      .filter((ticket) => {
        const matchSearch =
          !query ||
          ticket.id.toLowerCase().includes(query) ||
          ticket.nama.toLowerCase().includes(query) ||
          ticket.email.toLowerCase().includes(query);
        const matchStatus =
          status === "Semua Status" || ticket.status === status;
        const matchKategori =
          kategori === "Semua Kategori" || ticket.kategori === kategori;
        return matchSearch && matchStatus && matchKategori;
      })
      .sort((a, b) => (b.mulai?.getTime() || 0) - (a.mulai?.getTime() || 0));
  }, [bookings, search, status, kategori]);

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

  const handleConfirmCheckIn = async () => {
    if (!checkInTarget || checkInLoading) return;
    setCheckInLoading(true);
    setCheckInError("");

    try {
      await authFetch("/admin/booking/check-in", {
        method: "POST",
        body: { bookingId: checkInTarget.bookingId, via: "manual" },
      });
      setCheckInTarget(null);
      await loadBookings();
    } catch (err) {
      setCheckInError(err?.message || "Gagal check-in.");
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleQrScan = async (qrToken) => {
    const response = await authFetch("/admin/booking/check-in", {
      method: "POST",
      body: { qrToken, via: "scan_qr" },
    });
    await loadBookings();
    return response?.data ?? response;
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
          onClick={() => {
            setQrSession((s) => s + 1);
            setQrOpen(true);
          }}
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
          <div className="relative w-full xl:max-w-none xl:flex-1">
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

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <FilterSelect
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              label="Filter status tiket"
              className="w-full sm:w-52"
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
              className="w-full sm:w-52"
            >
              <option value="Semua Kategori">Semua Kategori</option>
              {kategoriOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>

            <button
              type="button"
              onClick={resetFilters}
              disabled={!filtersActive}
              aria-label="Reset filter"
              title="Reset filter"
              className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center self-start rounded-lg border border-black/15 text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70 sm:self-auto"
            >
              <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loadingBookings ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Icon
              icon="lucide:loader-circle"
              className="h-7 w-7 animate-spin text-primary"
            />
            <p className="mt-4 text-lg font-semibold text-gray-900">
              Memuat booking...
            </p>
          </div>
        ) : bookingsError && rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <Icon icon="lucide:alert-circle" className="h-6 w-6 text-red-500" />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Gagal memuat booking
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              {bookingsError}
            </p>
            <button
              type="button"
              onClick={loadBookings}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="m-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
            <img
              src={tiketKosongImage}
              alt=""
              className="h-auto w-40 max-w-full"
            />
            <p className="mt-4 text-sm font-medium text-black/60">
              {bookings.length === 0
                ? "Belum ada booking"
                : "Booking tidak ditemukan"}
            </p>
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
                        key={row.bookingId}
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
                            onClick={() => {
                              setCheckInError("");
                              setCheckInTarget(row);
                            }}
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

      <QrScannerModal
        key={qrSession}
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        onScan={handleQrScan}
      />

      <BookingDetail
        ticket={detailTarget}
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
      />

      <CheckInDialog
        ticket={checkInTarget}
        open={Boolean(checkInTarget)}
        onConfirm={handleConfirmCheckIn}
        onCancel={() => setCheckInTarget(null)}
        loading={checkInLoading}
        error={checkInError}
      />
    </section>
  );
}
