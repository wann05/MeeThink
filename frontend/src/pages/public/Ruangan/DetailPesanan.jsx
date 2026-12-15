import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import { apiRequest } from "../../../context/api.js";
import { useAuth } from "../../../context/authContext.js";
import { usePopupTransition } from "../../../utils/usePopupTransition.js";
import { formatPrice } from "../../../data/rooms.js";
import DenahRuangan from "./DenahRuangan.jsx";

// ============================================================
// Halaman Detail Pesanan — MeeThink
// Langkah 1 dari 3 proses booking. Dirender di dalam PublicLayout,
// jadi header/navbar dan footer TIDAK dibuat di file ini.
// Data ruangan dan catatan reservasi diambil dari API publik.
// ============================================================

/* ---------------- Data dummy ---------------- */

const STEP_LABELS = ["Detail Pesanan", "Tinjauan", "Pilih Metode Bayar"];

// Jam bulat 08:00 sampai 22:00
const HOUR_OPTIONS = Array.from(
  { length: 15 },
  (_, index) => `${String(8 + index).padStart(2, "0")}:00`,
);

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

const DAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/* ---------------- Helper ---------------- */

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDateDisplay(date) {
  if (!date) return "";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function hourOf(time) {
  return Number.parseInt(time.slice(0, 2), 10);
}

function formatHourLabel(time) {
  return time.replace(":", " : ");
}

const FALLBACK_ROOM_IMAGE = "/images/individualroom.jpg";

function mapRoomPesanan(item) {
  const photos = (Array.isArray(item?.photos) ? item.photos : [])
    .slice()
    .sort((a, b) => Number(a?.position ?? 0) - Number(b?.position ?? 0))
    .map((photo) => photo?.url)
    .filter(Boolean);

  const fasilitasDetail = (Array.isArray(item?.fasilitas) ? item.fasilitas : [])
    .map((fasilitas) => ({
      id: String(fasilitas?.id ?? ""),
      name: String(fasilitas?.name ?? "").trim(),
      icon: fasilitas?.icon || "",
    }))
    .filter((fasilitas) => fasilitas.name);

  const aturanPenggunaan = (
    Array.isArray(item?.aturan_penggunaan) ? item.aturan_penggunaan : []
  )
    .map((aturan) =>
      String(typeof aturan === "string" ? aturan : aturan?.aturan ?? "").trim(),
    )
    .filter(Boolean);

  const capacityMax = Number(item?.capacity_max) || 0;
  const caption = String(item?.caption ?? "").trim();
  const description = String(item?.description ?? "").trim();
  const shortDescription = caption || description;
  const jenisName = String(item?.jenis_name ?? "").trim();

  return {
    id: String(item?.id ?? ""),
    nama: String(item?.name ?? "").trim(),
    deskripsi: [jenisName, shortDescription].filter(Boolean).join(" · "),
    deskripsiPanjang: description || shortDescription,
    kategori: String(item?.category_name ?? "").trim(),
    categoryId: String(item?.category_id ?? ""),
    categoryName: String(item?.category_name ?? "").trim(),
    jenisId: String(item?.jenis_id ?? ""),
    jenis: jenisName,
    jenisName,
    aturanPenggunaan,
    kapasitasMin: capacityMax,
    kapasitasMax: capacityMax,
    fasilitas: fasilitasDetail.map((fasilitas) => fasilitas.name),
    fasilitasDetail,
    harga: Number(item?.price_per_hour) || 0,
    priceUnit: "/jam",
    imageUrl: photos[0] || "",
    photos:
      photos.length > 0
        ? photos
        : [FALLBACK_ROOM_IMAGE, FALLBACK_ROOM_IMAGE, FALLBACK_ROOM_IMAGE],
    status: String(item?.status ?? "").trim(),
  };
}

function labelKapasitas(room) {
  const max = Number(room?.kapasitasMax) || 0;
  const min = Number(room?.kapasitasMin) || max;

  if (!max) return "-";
  return min && min !== max ? `${min}-${max} orang` : `${max} orang`;
}

function isIndividualDeskRoom(room) {
  const jenis = String(room?.jenisName || room?.jenis || room?.kategori || "")
    .trim()
    .toLowerCase();
  return (
    jenis.includes("individual") ||
    jenis.includes("individu") ||
    String(room?.jenisId ?? "") === "1"
  );
}

function pecahCatatan(value) {
  if (Array.isArray(value)) {
    return value.map((line) => String(line ?? "").trim()).filter(Boolean);
  }
  return String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function toDateInputValue(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getInitialSchedule() {
  const now = new Date();
  const today = startOfDay(now);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startHour = now.getHours() < 8 ? 8 : now.getHours() + 1;
  if (startHour >= 22) {
    return { date: tomorrow, startTime: "08:00", endTime: "10:00" };
  }

  const endHour = Math.min(startHour + 2, 22);
  return {
    date: today,
    startTime: `${String(startHour).padStart(2, "0")}:00`,
    endTime: `${String(endHour).padStart(2, "0")}:00`,
  };
}

function isPastHourOnDate(date, time) {
  const now = new Date();
  return isSameDay(date, startOfDay(now)) && hourOf(time) <= now.getHours();
}

/* ---------------- DatePicker ---------------- */

function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const { mounted, visible } = usePopupTransition(open);
  const containerRef = useRef(null);
  const today = startOfDay(new Date());
  const selectedDate = value ? startOfDay(value) : today;
  const [viewMonth, setViewMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const viewYear = viewMonth.getFullYear();
  const viewMonthIndex = viewMonth.getMonth();
  const firstDay = new Date(viewYear, viewMonthIndex, 1);
  const daysInMonth = new Date(viewYear, viewMonthIndex + 1, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonthIndex > today.getMonth());

  const cells = [];
  for (let i = 0; i < mondayOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(viewYear, viewMonthIndex, day));
  }

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }

    setViewMonth(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
    setOpen(true);
  };

  const handleSelect = (date) => {
    onChange(date);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Pilih tanggal"
        aria-expanded={open}
        onClick={handleToggle}
        className="relative flex w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-left font-[inherit] transition-colors focus:outline-none focus-visible:border-[#5B3FD9] focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/20"
      >
        <Icon
          icon="lucide:calendar"
          className="h-4 w-4 shrink-0 text-[#5B3FD9]"
        />
        <span className="flex-1 text-sm text-gray-900">
          {formatDateDisplay(selectedDate)}
        </span>
        <Icon
          icon="lucide:chevron-down"
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-300 ease-in-out ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {mounted && (
        <div
          className={`absolute left-0 top-full z-50 mt-2 w-[300px] rounded-xl border border-gray-200 bg-white p-4 shadow-sm ${
            visible ? "dropdown-panel-in" : "dropdown-panel-out pointer-events-none"
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              disabled={!canGoPrev}
              onClick={() =>
                setViewMonth(new Date(viewYear, viewMonthIndex - 1, 1))
              }
              className={`flex h-8 w-8 items-center justify-center rounded-md font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 ${canGoPrev
                  ? "text-gray-600 hover:bg-gray-100"
                  : "cursor-not-allowed text-gray-300"
                }`}
            >
              <Icon icon="lucide:chevron-left" className="h-4 w-4" />
            </button>
            <span className="text-sm font-semibold text-gray-900">
              {MONTH_NAMES_ID[viewMonthIndex]} {viewYear}
            </span>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() =>
                setViewMonth(new Date(viewYear, viewMonthIndex + 1, 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-md font-[inherit] text-gray-600 transition-colors hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40"
            >
              <Icon icon="lucide:chevron-right" className="h-4 w-4" />
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 gap-1">
            {DAY_LABELS.map((day) => (
              <div
                key={day}
                className="flex h-8 items-center justify-center text-xs font-medium text-gray-500"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="h-8 w-8" />;
              }

              const dayDate = startOfDay(date);
              const isSelected = isSameDay(dayDate, selectedDate);
              const isToday = isSameDay(dayDate, today);
              const isPast = dayDate < today;
              const label = `${dayDate.getDate()} ${MONTH_NAMES_ID[dayDate.getMonth()]} ${dayDate.getFullYear()}`;

              return (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  disabled={isPast}
                  onClick={() => handleSelect(dayDate)}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 ${isSelected
                      ? "bg-[#5B3FD9] text-white"
                      : isPast
                        ? "cursor-not-allowed text-gray-300"
                        : "text-gray-700 hover:bg-gray-100"
                    } ${isToday && !isSelected ? "ring-1 ring-[#5B3FD9]" : ""}`}
                >
                  {dayDate.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Hour Dropdown ---------------- */

function HourDropdown({ ariaLabel, value, onChange, isOptionDisabled }) {
  const [open, setOpen] = useState(false);
  const { mounted, visible } = usePopupTransition(open);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  const isDisabled = (time) => Boolean(isOptionDisabled?.(time));
  const selectedIndex = HOUR_OPTIONS.indexOf(value);

  const getInitialHighlight = () => {
    if (selectedIndex >= 0 && !isDisabled(HOUR_OPTIONS[selectedIndex])) {
      return selectedIndex;
    }
    return HOUR_OPTIONS.findIndex((time) => !isDisabled(time));
  };

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector('[data-highlighted="true"]');
    node?.scrollIntoView({ block: "nearest" });
  }, [open, highlightedIndex]);

  const openList = () => {
    setHighlightedIndex(getInitialHighlight());
    setOpen(true);
  };

  const handleSelect = (time) => {
    if (isDisabled(time)) return;
    onChange(time);
    setOpen(false);
  };

  const moveHighlight = (direction) => {
    let next = highlightedIndex;
    for (let step = 0; step < HOUR_OPTIONS.length; step += 1) {
      next = (next + direction + HOUR_OPTIONS.length) % HOUR_OPTIONS.length;
      if (!isDisabled(HOUR_OPTIONS[next])) {
        setHighlightedIndex(next);
        return;
      }
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (open) {
        moveHighlight(1);
      } else {
        openList();
      }
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (open) {
        moveHighlight(-1);
      } else {
        openList();
      }
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      if (!open) return;
      event.preventDefault();
      if (highlightedIndex >= 0) {
        handleSelect(HOUR_OPTIONS[highlightedIndex]);
      }
      return;
    }

    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === "Tab" && open) {
      setOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white py-2.5 pl-3 pr-2 text-left text-sm font-[inherit] text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 ${open
            ? "border-[#5B3FD9] ring-2 ring-[#5B3FD9]/20"
            : "border-gray-300"
          }`}
      >
        <span>{formatHourLabel(value)}</span>
        <Icon
          icon="lucide:chevron-down"
          className={`h-4 w-4 shrink-0 transition-transform duration-300 ease-in-out ${open ? "rotate-180 text-[#5B3FD9]" : "text-[#5B3FD9]/60"
            }`}
        />
      </button>

      {mounted && (
        <div
          ref={listRef}
          role="listbox"
          aria-label={ariaLabel}
          className={`absolute left-0 right-0 top-full z-50 mt-2 max-h-60 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg shadow-[#5B3FD9]/10 [scrollbar-width:thin] ${
            visible ? "dropdown-panel-in" : "dropdown-panel-out pointer-events-none"
          }`}
          style={{
            scrollbarColor: "rgba(91, 63, 217, 0.35) transparent",
          }}
        >
          {HOUR_OPTIONS.map((time, index) => {
            const disabled = isDisabled(time);
            const selected = time === value;
            const highlighted = index === highlightedIndex;

            return (
              <button
                key={time}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={selected}
                aria-disabled={disabled}
                disabled={disabled}
                data-highlighted={highlighted}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => {
                  if (!disabled) setHighlightedIndex(index);
                }}
                onClick={() => handleSelect(time)}
                className={`mb-1 flex h-10 w-full items-center rounded-lg px-3 text-left text-sm font-[inherit] transition-colors duration-150 last:mb-0 ${disabled
                    ? "cursor-not-allowed text-gray-400"
                    : selected
                      ? "bg-[#F1EEFF] font-semibold text-[#5B3FD9]"
                      : highlighted
                        ? "bg-[#F1EEFF]/70 text-gray-900"
                        : "text-gray-900 hover:bg-[#F1EEFF]/70"
                  }`}
              >
                {formatHourLabel(time)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------------- Stepper ---------------- */

function Stepper() {
  const lastIndex = STEP_LABELS.length - 1;

  return (
    <ol className="mx-auto flex w-full max-w-[400px] items-start pb-10 sm:pb-9">
      {STEP_LABELS.map((label, index) => {
        const active = index === 0;
        const isLast = index === lastIndex;

        return (
          <li
            key={label}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center sm:h-[41px] sm:w-[41px]">
              <span
                className={`flex h-full w-full items-center justify-center rounded-full border text-sm font-bold sm:text-base ${
                  active
                    ? "border-[#5B3FD9] bg-[#5B3FD9] text-white"
                    : "border-gray-300 bg-white text-gray-400"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`absolute left-1/2 top-full mt-2 w-16 -translate-x-1/2 text-center text-[10px] leading-[1.25] sm:mt-2.5 sm:w-auto sm:whitespace-nowrap sm:text-base sm:leading-normal ${
                  active ? "font-medium text-black" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <div className="mx-1.5 mt-4 h-px flex-1 bg-gray-300 sm:mx-4 sm:mt-5" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
/* ---------------- Summary Card ---------------- */

function SummaryCard({
  room,
  date,
  startTime,
  endTime,
  selectedSeat,
  total,
  canContinue,
  onContinue,
  selectionLabel = "Meja",
}) {
  return (
    <aside className="self-start lg:sticky lg:top-24">
      <div className="rounded-[12px] border border-[#DCDCDC] bg-white px-7 pb-5 pt-4 text-left max-lg:px-5">
        <h2 className="m-0 mt-1 text-[21px] font-bold leading-[1.18] tracking-[-0.24px] text-[#111111]">{room.nama}</h2>
        <div className="mt-3 border-t border-[#DCDCDC]" />

        {/* Kotak abu-abu 1 */}
        <div className="mt-4 rounded-[12px] bg-[#F5F5F5] px-5 pb-5 pt-4">
          <p className="flex items-center gap-2 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
            <Icon icon="lucide:users" className="h-4 w-4 text-[#5B3FD9]" />
            {labelKapasitas(room)}
          </p>
          <p className="mt-4">
            <span className="text-[20px] font-bold leading-7 text-[#111111]">
              IDR {formatPrice(room.harga)}
            </span>
            <span className="ml-1 text-[12px] leading-5 text-[#555555]">
              {room.priceUnit || "/jam/meja"}
            </span>
          </p>
        </div>

        {/* Kotak abu-abu 2 */}
        <div className="mt-4 rounded-[12px] bg-[#F5F5F5] px-5 pb-5 pt-4">
          <h3 className="text-[14px] font-normal leading-6 text-[#111111] sm:text-[15px]">
            Waktu dan {selectionLabel}
          </h3>
          <div className="mt-3 space-y-2">
            <div className="rounded-lg bg-white px-4 py-2.5 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
              {formatDateDisplay(date) || "-"}
            </div>
            <div className="flex items-stretch gap-2">
              <div className="flex flex-1 items-center justify-center rounded-lg bg-white px-3 py-2.5 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
                {formatHourLabel(startTime)} - {formatHourLabel(endTime)}
              </div>
              <div className="flex w-16 items-center justify-center rounded-lg bg-white text-[14px] leading-6 text-[#111111] sm:text-[15px]">
                {selectedSeat || "-"}
              </div>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="mt-4 flex items-center justify-between rounded-[12px] bg-[#F5F5F5] px-5 py-4">
          <span className="text-[14px] leading-7 text-[#111111] sm:text-[15px]">Total</span>
          <span className="text-[20px] font-bold leading-7 text-[#111111]">
            IDR {formatPrice(total)}
          </span>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue}
            className={`inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-[10px] px-5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-[220px] ${
              canContinue
                ? "bg-[#5B3FD9] text-white hover:bg-[#4A32B8]"
                : "bg-gray-200 text-gray-500"
            }`}
          >
            Lanjutkan
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ---------------- Halaman ---------------- */

export default function DetailPesanan() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { authFetch } = useAuth();
  const roomFromState = location.state?.room ?? null;

  const [room, setRoom] = useState(roomFromState);
  const [loadingRoom, setLoadingRoom] = useState(!roomFromState);
  const [initialSchedule] = useState(getInitialSchedule);
  const [date, setDate] = useState(() => initialSchedule.date);
  const [startTime, setStartTime] = useState(() => initialSchedule.startTime);
  const [endTime, setEndTime] = useState(() => initialSchedule.endTime);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [occupiedUnitCodes, setOccupiedUnitCodes] = useState([]);
  const [catatanReservasi, setCatatanReservasi] = useState({
    catatan_pembayaran: [
      "Pemesanan yang sudah dikonfirmasi tidak dapat dibatalkan.",
      "Pembayaran yang sudah dilakukan tidak dapat dikembalikan.",
      "Pemesanan yang tidak dihadiri tetap dihitung terpakai.",
    ],
    catatan_penggunaan: [
      "Meja yang sudah dipesan tidak dapat ditukar dengan meja lain.",
      "Jadwal dan meja yang dipilih saat pemesanan berlaku sampai sesi selesai.",
    ],
  });

  useEffect(() => {
    let active = true;

    async function loadRoom() {
      if (!roomFromState) setLoadingRoom(true);

      try {
        const data = await apiRequest(`/ruangan/${id}`);
        const item = Array.isArray(data) ? data[0] : data?.data ?? data;
        if (!active) return;
        if (item) setRoom(mapRoomPesanan(item));
      } catch {
        if (!active) return;
      } finally {
        if (active) setLoadingRoom(false);
      }
    }

    loadRoom();

    return () => {
      active = false;
    };
  }, [id, roomFromState]);

  useEffect(() => {
    let active = true;

    async function loadOccupiedUnits() {
      if (!room?.id) return;

      try {
        const params = new URLSearchParams({
          date: toDateInputValue(date),
          startTime,
          endTime,
        });
        const response = await authFetch(
          `/ruangan/${room.id}/ketersediaan?${params.toString()}`,
        );
        const data = response?.data ?? response;
        if (!active) return;
        setOccupiedUnitCodes(
          Array.isArray(data?.occupiedUnitCodes) ? data.occupiedUnitCodes : [],
        );
      } catch {
        if (active) setOccupiedUnitCodes([]);
      }
    }

    loadOccupiedUnits();

    return () => {
      active = false;
    };
  }, [room?.id, date, startTime, endTime, authFetch]);

  useEffect(() => {
    let active = true;

    async function loadCatatan() {
      try {
        const response = await authFetch("/ruangan/catatan-reservasi");
        const data = response?.data ?? response;
        if (!active) return;
        setCatatanReservasi({
          catatan_pembayaran: pecahCatatan(data?.catatan_pembayaran),
          catatan_penggunaan: pecahCatatan(data?.catatan_penggunaan),
        });
      } catch {
        if (!active) return;
      }
    }

    loadCatatan();

    return () => {
      active = false;
    };
  }, [authFetch]);

  if (!room && loadingRoom) {
    return (
      <div className="w-full bg-white px-5 py-20 text-center font-sans text-base text-[#666666]">
        Memuat detail pesanan...
      </div>
    );
  }

  if (!room) {
    return <Navigate to="/ruangan" replace />;
  }

  const isIndividual = isIndividualDeskRoom(room);
  const effectiveSelectedSeat =
    selectedSeat && occupiedUnitCodes.includes(selectedSeat)
      ? null
      : selectedSeat;

  const startHour = hourOf(startTime);
  const endHour = hourOf(endTime);
  const duration = endHour - startHour;
  const isValidTime = duration > 0;
  // Total = harga x durasi jam
  const total = isValidTime ? room.harga * duration : 0;
  const canContinue = Boolean(effectiveSelectedSeat) && isValidTime;

  const handleStartTimeChange = (event) => {
    const nextStart = event.target.value;
    setStartTime(nextStart);

    const nextStartHour = hourOf(nextStart);
    if (nextStartHour >= endHour) {
      // Jam selesai ikut maju satu jam, maksimal 22:00
      const nextEndHour = Math.min(nextStartHour + 1, 22);
      setEndTime(`${String(nextEndHour).padStart(2, "0")}:00`);
    }
  };

  const handleDateChange = (nextDate) => {
    const selectedDate = startOfDay(nextDate);
    const now = new Date();

    if (isSameDay(selectedDate, startOfDay(now))) {
      const minStartHour = now.getHours() < 8 ? 8 : now.getHours() + 1;

      if (minStartHour >= 22) {
        const tomorrow = new Date(selectedDate);
        tomorrow.setDate(tomorrow.getDate() + 1);
        setDate(tomorrow);
        setStartTime("08:00");
        setEndTime("10:00");
        return;
      }

      if (hourOf(startTime) < minStartHour) {
        setStartTime(`${String(minStartHour).padStart(2, "0")}:00`);
        if (hourOf(endTime) <= minStartHour) {
          setEndTime(
            `${String(Math.min(minStartHour + 2, 22)).padStart(2, "0")}:00`,
          );
        }
      }
    }

    setDate(selectedDate);
  };

  const handleDenahSelect = (seatId) => {
    setSelectedSeat(seatId);
  };

  const handleContinue = () => {
    if (!canContinue) return;

    navigate(`/ruangan/${id}/tinjauan`, {
      state: {
        room,
        date,
        startTime,
        endTime,
        duration,
        selectedSeat: effectiveSelectedSeat,
        services: [],
        total,
      },
    });
  };

  return (
  <div className="w-full bg-white font-sans text-left text-black">
    <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-10 md:px-8 lg:pb-24 lg:pt-16 xl:px-0">
       {/* 1. Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-base text-black">
          <Link
            to="/ruangan"
            className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
          >
            Ruangan
          </Link>
          <span className="mx-1 text-black">/</span>
          <Link
            to={`/ruangan/${id}`}
            className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
          >
            {room.nama}
          </Link>
          <span className="mx-1 text-black">/</span>
          <span className="text-black">Booking</span>
        </nav>
        {/* 2. Stepper */}
        <div className="mt-6">
          <Stepper />
        </div>

                {/* 3. Judul + konten 2 kolom */}
        <h2 className="mb-3 mt-8 text-[21px] font-bold text-black">
          Informasi Ruangan
        </h2>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[70fr_49fr] lg:items-start lg:gap-6">
          {/* Kolom kiri */}
          <div className="min-w-0 space-y-6">
            {/* A. Informasi Ruangan */}
            <section>
              <div className="rounded-[12px] border border-[#DCDCDC] bg-white px-7 pb-5 pt-4 max-lg:px-5">
                <h3 className="m-0 mt-1 text-[21px] font-bold leading-[1.18] tracking-[-0.24px] text-[#111111]">{room.nama}</h3>
                <p className="mt-4 flex items-center gap-2 text-[14px] font-normal leading-6 text-[#111111] sm:text-[15px]">
                  <Icon icon="lucide:users" className="h-4 w-4 text-[#5B3FD9]" />
                  {labelKapasitas(room)}
                </p>
                <p className="mt-4">
                  <span className="text-[20px] font-bold leading-7 text-[#111111]">
                    IDR {formatPrice(room.harga)}
                  </span>
                  <span className="ml-1 text-[12px] leading-5 text-[#555555]">
                    {room.priceUnit || "/jam/meja"}
                  </span>
                </p>
              </div>
            </section>

            {/* B. Jadwal Penggunaan */}
            <section>
              <h2 className="mb-3 text-[21px] font-bold text-black">
                Jadwal Penggunaan
              </h2>
              <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Pilih tanggal */}
                  <div>
                    <span className="mb-2 block text-sm font-medium text-gray-700">
                      Pilih tanggal
                    </span>
                    <DatePicker value={date} onChange={handleDateChange} />
                  </div>

                  {/* Pilih jam */}
                  <div>
                    <span
                      id="label-jam"
                      className="mb-2 block text-sm font-medium text-gray-700"
                    >
                      Pilih jam
                    </span>
                    <div
                      role="group"
                      aria-labelledby="label-jam"
                      className="flex items-center gap-2"
                    >
                      <HourDropdown
                        ariaLabel="Jam mulai"
                        value={startTime}
                        onChange={(time) =>
                          handleStartTimeChange({ target: { value: time } })
                        }
                        isOptionDisabled={(time) => isPastHourOnDate(date, time)}
                      />

                      <span className="text-gray-500">–</span>

                      <HourDropdown
                        ariaLabel="Jam selesai"
                        value={endTime}
                        onChange={setEndTime}
                        isOptionDisabled={(time) =>
                          hourOf(time) <= startHour || isPastHourOnDate(date, time)
                        }
                      />
                    </div>
                    {!isValidTime && (
                      <p className="mt-2 text-xs text-red-500">
                        Jam selesai harus lebih besar dari jam mulai.
                      </p>
                    )}
                  </div>
                </div>

                {/* Denah ditampilkan berdasarkan jenis ruangan dari database */}
                <DenahRuangan
                  room={room}
                  selectedSeat={effectiveSelectedSeat}
                  onSelect={handleDenahSelect}
                  occupiedUnitCodes={occupiedUnitCodes}
                />
              </div>
            </section>

            {/* C. Catatan Reservasi */}
            <section>
              <h2 className="mb-3 text-[21px] font-bold text-black">
                Catatan Reservasi
              </h2>
              <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
                <div>
                  <h3 className="text-base font-bold text-black">
                    Pembayaran
                  </h3>
                  <div className="mt-2 space-y-1 text-sm leading-relaxed text-gray-700">
                    {catatanReservasi.catatan_pembayaran.length > 0 ? (
                      catatanReservasi.catatan_pembayaran.map((line, index) => (
                        <p key={`${line}-${index}`}>{line}</p>
                      ))
                    ) : (
                      <p>Belum ada catatan pembayaran.</p>
                    )}
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="text-base font-bold text-black">
                    Penggunaan Ruangan
                  </h3>
                  <div className="mt-2 space-y-1 text-sm leading-relaxed text-gray-700">
                    {catatanReservasi.catatan_penggunaan.length > 0 ? (
                      catatanReservasi.catatan_penggunaan.map((line, index) => (
                        <p key={`${line}-${index}`}>{line}</p>
                      ))
                    ) : (
                      <p>Belum ada catatan penggunaan ruangan.</p>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Kolom kanan */}
          <SummaryCard
            room={room}
            date={date}
            startTime={startTime}
            endTime={endTime}
            selectedSeat={effectiveSelectedSeat}
            total={total}
            canContinue={canContinue}
            onContinue={handleContinue}
            selectionLabel={isIndividual ? "Meja" : "Ruangan"}
          />
        </div>
      </div>
    </div>
  );
}
