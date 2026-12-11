import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import {
  findByRoomId,
  formatPrice,
  getCapacityLabel,
} from "../../../data/rooms.js";

// ============================================================
// Halaman Detail Pesanan — MeeThink
// Langkah 1 dari 3 proses booking. Dirender di dalam PublicLayout,
// jadi header/navbar dan footer TIDAK dibuat di file ini.
// Semua data masih dummy dan belum memakai API/backend.
// ============================================================

/* ---------------- Data dummy ---------------- */

// TODO: ambil dari backend berdasarkan tanggal dan jam
const OCCUPIED_SEATS = [];

const SERVICE_OPTIONS = [
  { id: "makanan", label: "Makanan", icon: "cloche" },
  { id: "minuman", label: "Minuman", icon: "cup" },
];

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

function ServiceIcon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "currentColor",
    className: "h-5 w-5 shrink-0",
    "aria-hidden": true,
  };

  if (name === "cloche") {
    return (
      <svg {...common}>
        <circle cx="12" cy="5.8" r="1.5" />
        <path d="M3.5 16.5a8.5 8.5 0 0 1 17 0z" />
        <rect x="2" y="18" width="20" height="2.4" rx="1.2" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="6" y="5.5" width="12" height="2.4" rx="1.2" />
      <path d="M7 9h10l-1.1 10.3a1.6 1.6 0 0 1-1.6 1.4H9.7a1.6 1.6 0 0 1-1.6-1.4L7 9z" />
    </svg>
  );
}

// Denah ruangan memakai koordinat 100 x 64
const PLAN_HEIGHT = 64;
const planPct = (value) => `${(value / PLAN_HEIGHT) * 100}%`;

// 43 meja: id = label, x/y adalah titik tengah dalam persen terhadap frame denah
const SEATS = [
  // A1 - A7 (x = 8)
  { id: "A1", label: "A1", x: 8, y: 8.5 },
  { id: "A2", label: "A2", x: 8, y: 21.9 },
  { id: "A3", label: "A3", x: 8, y: 35.3 },
  { id: "A4", label: "A4", x: 8, y: 48.5 },
  { id: "A5", label: "A5", x: 8, y: 61.3 },
  { id: "A6", label: "A6", x: 8, y: 73.3 },
  { id: "A7", label: "A7", x: 8, y: 84 },
  // B1 - B4 (y = 8.5)
  { id: "B1", label: "B1", x: 29, y: 8.5 },
  { id: "B2", label: "B2", x: 43, y: 8.5 },
  { id: "B3", label: "B3", x: 57, y: 8.5 },
  { id: "B4", label: "B4", x: 71, y: 8.5 },
  // C1 - C7 (x = 92)
  { id: "C1", label: "C1", x: 92, y: 8.5 },
  { id: "C2", label: "C2", x: 92, y: 21.9 },
  { id: "C3", label: "C3", x: 92, y: 35.3 },
  { id: "C4", label: "C4", x: 92, y: 48.5 },
  { id: "C5", label: "C5", x: 92, y: 61.3 },
  { id: "C6", label: "C6", x: 92, y: 73.3 },
  { id: "C7", label: "C7", x: 92, y: 84.6 },
  // D1 - D5 (x = 26)
  { id: "D1", label: "D1", x: 26, y: 28 },
  { id: "D2", label: "D2", x: 26, y: 41.2 },
  { id: "D3", label: "D3", x: 26, y: 53.8 },
  { id: "D4", label: "D4", x: 26, y: 66.2 },
  { id: "D5", label: "D5", x: 26, y: 78.7 },
  // E1 - E5 (x = 40.7)
  { id: "E1", label: "E1", x: 40.7, y: 28 },
  { id: "E2", label: "E2", x: 40.7, y: 41.2 },
  { id: "E3", label: "E3", x: 40.7, y: 53.8 },
  { id: "E4", label: "E4", x: 40.7, y: 66.2 },
  { id: "E5", label: "E5", x: 40.7, y: 78.7 },
  // F1 - F5 (x = 59.7)
  { id: "F1", label: "F1", x: 59.7, y: 28 },
  { id: "F2", label: "F2", x: 59.7, y: 41.2 },
  { id: "F3", label: "F3", x: 59.7, y: 53.8 },
  { id: "F4", label: "F4", x: 59.7, y: 66.2 },
  { id: "F5", label: "F5", x: 59.7, y: 78.7 },
  // G1 - G5 (x = 74.8)
  { id: "G1", label: "G1", x: 74.8, y: 28 },
  { id: "G2", label: "G2", x: 74.8, y: 41.2 },
  { id: "G3", label: "G3", x: 74.8, y: 53.8 },
  { id: "G4", label: "G4", x: 74.8, y: 66.2 },
  { id: "G5", label: "G5", x: 74.8, y: 78.7 },
];

/* ---------------- DatePicker ---------------- */

function DatePicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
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
          className="h-4 w-4 shrink-0 text-gray-400"
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-[300px] rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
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
          className={`h-4 w-4 shrink-0 transition-transform duration-150 ${open ? "rotate-180 text-[#5B3FD9]" : "text-[#5B3FD9]/60"
            }`}
        />
      </button>

      {open && (
        <div
          ref={listRef}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-60 overflow-y-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg shadow-[#5B3FD9]/10 [scrollbar-width:thin]"
          style={{
            animation: "hourDropdownIn 150ms ease-out",
            scrollbarColor: "rgba(91, 63, 217, 0.35) transparent",
          }}
        >
          <style>
            {`@keyframes hourDropdownIn {
              from { opacity: 0; transform: translateY(-4px); }
              to { opacity: 1; transform: translateY(0); }
            }`}
          </style>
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
    <ol className="mx-auto flex w-full max-w-[400px] items-start pb-9">
      {STEP_LABELS.map((label, index) => {
        const active = index === 0;
        const isLast = index === lastIndex;

        return (
          <li
            key={label}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center sm:h-[41px] sm:w-[41px]">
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
                className={`absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap text-xs sm:text-base ${
                  active ? "font-medium text-black" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <div className="mx-2 mt-[18px] h-px flex-1 bg-gray-300 sm:mx-4 sm:mt-5" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
/* ---------------- Seat ---------------- */

function Seat({ seat, selected, occupied, onSelect }) {
  const status = occupied ? "terisi" : selected ? "dipilih" : "tersedia";

  return (
    <button
      type="button"
      aria-label={`Meja ${seat.id} - ${status}`}
      aria-pressed={selected}
      disabled={occupied}
      onClick={() => onSelect(seat.id)}
      style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
      className={`absolute flex aspect-square w-[8.4%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border text-[11px] font-medium font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/50 focus-visible:ring-offset-1 md:text-sm ${occupied
          ? "cursor-not-allowed border-[#F3B9B9] bg-[#FDE2E2] text-[#B45454]"
          : selected
            ? "border-[#5FBF8A] bg-[#DDF7E8] text-[#1F7A4D]"
            : "border-gray-300 bg-white text-gray-600 hover:border-[#5B3FD9] hover:text-[#5B3FD9]"
        }`}
    >
      {seat.label}
    </button>
  );
}

/* ---------------- Seat Map ---------------- */

// Garis sekat denah (persen)
const TOP_VERTICAL_DIVIDERS = [21.9, 35.9, 50, 63.9, 78];
const LEFT_HORIZONTAL_DIVIDERS = [15, 28.5, 41.9, 54.7, 67.2, 78.9];
const RIGHT_HORIZONTAL_DIVIDERS = LEFT_HORIZONTAL_DIVIDERS;
const MIDDLE_HORIZONTAL_DIVIDERS = [34.8, 47.7, 60, 72.3];

function SeatMap({ selectedSeat, onSelect }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <div className="relative mx-auto aspect-[1240/1265] w-full min-w-[480px] max-w-[560px] border-l-[3px] border-r-[3px] border-t-[3px] border-[#D9D9D9] bg-[#F7F7F7]">
        {/* Garis sekat */}
        {TOP_VERTICAL_DIVIDERS.map((left) => (
          <div
            key={`top-v-${left}`}
            className="pointer-events-none absolute w-[3px] -translate-x-1/2 bg-[#D9D9D9]"
            style={{ left: `${left}%`, top: "1.5%", height: "13.3%" }}
          />
        ))}

        {LEFT_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`left-h-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: 0, top: `${top}%`, width: "14.8%" }}
          />
        ))}

        {RIGHT_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`right-h-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: "85.5%", top: `${top}%`, width: "14.5%" }}
          />
        ))}

        {MIDDLE_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`mid-de-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: "19.2%", top: `${top}%`, width: "27.7%" }}
          />
        ))}

        {MIDDLE_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`mid-fg-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: "53.2%", top: `${top}%`, width: "27.8%" }}
          />
        ))}

        {[33, 67.1].map((left) => (
          <div
            key={`mid-v-${left}`}
            className="pointer-events-none absolute w-[3px] -translate-x-1/2 bg-[#D9D9D9]"
            style={{ left: `${left}%`, top: "21.3%", height: "64.1%" }}
          />
        ))}

        {/* Dinding bawah dengan celah pintu di tengah */}
        <div
          className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
          style={{ left: 0, bottom: 0, width: "40%" }}
        />
        <div
          className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
          style={{ left: "59.5%", bottom: 0, width: "40.5%" }}
        />
        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-xs text-gray-500"
          style={{ left: "50%", top: "94%" }}
        >
          Pintu
        </span>

        {/* Meja */}
        {SEATS.map((seat) => (
          <Seat
            key={seat.id}
            seat={seat}
            selected={selectedSeat === seat.id}
            occupied={OCCUPIED_SEATS.includes(seat.id)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------- Denah Ruangan (selain Individual Desk) ---------------- */

// Individual Desk tetap memakai SeatMap. Lima kategori lainnya memakai
// denah area ruangan yang ditentukan oleh id ruangan.
const ROOM_MAP_TYPE_BY_ROOM_ID = {
  "room-2": "study",
  "room-3": "discussion",
  "room-4": "meeting",
  "room-5": "conference",
  "room-6": "workshop",
};

const ROOM_STATUS_LABEL = {
  available: "Tersedia",
  booked: "Sedang Dibooking",
  unavailable: "Tidak Tersedia",
};

// TODO: ambil dari backend berdasarkan tanggal dan jam
const ROOM_STATUS = {
  SR01: "available",
  SR02: "booked",
  SR03: "available",
  SR04: "unavailable",
  SR05: "available",
  DR01: "available",
  DR02: "available",
  DR03: "booked",
  DR04: "available",
  DR05: "unavailable",
  DR06: "available",
  MR01: "booked",
  MR02: "available",
  MR03: "available",
  MR04: "available",
  CR01: "available",
  CR02: "booked",
  WR01: "available",
  WR02: "available",
};

// Tata letak tiap kategori. Koordinat x/w dalam persen (0-100),
// y/h dalam satuan denah 0-64.
const ROOM_MAP_CONFIG = {
  study: {
    capacity: "2-4 Orang",
    rooms: [
      { code: "SR01", x: 6, y: 4, w: 28, h: 24, doorSide: "bottom" },
      { code: "SR02", x: 36, y: 4, w: 28, h: 24, doorSide: "bottom" },
      { code: "SR03", x: 66, y: 4, w: 28, h: 24, doorSide: "bottom" },
      { code: "SR04", x: 6, y: 34, w: 28, h: 26, doorSide: "top" },
      { code: "SR05", x: 36, y: 34, w: 28, h: 26, doorSide: "top" },
    ],
    corridors: [{ orientation: "horizontal", at: 31, from: 6, to: 94 }],
    labels: [
      { text: "Lorong", x: 50, y: 31 },
      { text: "Lobby", x: 80, y: 41 },
    ],
    entrance: { x: 80, y: 55, side: "bottom" },
  },
  discussion: {
    capacity: "4-8 Orang",
    rooms: [
      { code: "DR01", x: 8, y: 4, w: 27, h: 24, doorSide: "bottom" },
      { code: "DR02", x: 37, y: 4, w: 27, h: 24, doorSide: "bottom" },
      { code: "DR03", x: 66, y: 4, w: 27, h: 24, doorSide: "bottom" },
      { code: "DR04", x: 8, y: 36, w: 27, h: 24, doorSide: "top" },
      { code: "DR05", x: 37, y: 36, w: 27, h: 24, doorSide: "top" },
      { code: "DR06", x: 66, y: 36, w: 27, h: 24, doorSide: "top" },
    ],
    corridors: [{ orientation: "horizontal", at: 32, from: 0, to: 93 }],
    labels: [{ text: "Lorong", x: 50, y: 32 }],
    entrance: { x: 12, y: 32, side: "left" },
  },
  meeting: {
    capacity: "6-12 Orang",
    rooms: [
      { code: "MR01", x: 6, y: 4, w: 36, h: 22, doorSide: "right" },
      { code: "MR02", x: 58, y: 4, w: 36, h: 22, doorSide: "left" },
      { code: "MR03", x: 6, y: 38, w: 36, h: 22, doorSide: "right" },
      { code: "MR04", x: 58, y: 38, w: 36, h: 22, doorSide: "left" },
    ],
    corridors: [
      { orientation: "vertical", at: 50, from: 0, to: 64 },
      { orientation: "horizontal", at: 32, from: 6, to: 94 },
    ],
    labels: [{ text: "Lorong", x: 50, y: 32 }],
    entrance: { x: 50, y: 58, side: "bottom" },
  },
  conference: {
    capacity: "12-20 Orang",
    rooms: [
      { code: "CR01", x: 6, y: 4, w: 38, h: 48, doorSide: "right" },
      { code: "CR02", x: 56, y: 4, w: 38, h: 48, doorSide: "left" },
    ],
    corridors: [
      { orientation: "vertical", at: 50, from: 4, to: 64 },
      { orientation: "horizontal", at: 58, from: 6, to: 94 },
    ],
    labels: [{ text: "Lorong", x: 50, y: 38 }],
    entrance: { x: 50, y: 58, side: "bottom" },
  },
  workshop: {
    capacity: "15-30 Orang",
    rooms: [
      { code: "WR01", x: 4, y: 4, w: 44, h: 48, doorSide: "bottom" },
      { code: "WR02", x: 52, y: 4, w: 44, h: 48, doorSide: "bottom" },
    ],
    corridors: [{ orientation: "horizontal", at: 58, from: 4, to: 96 }],
    labels: [{ text: "Lorong", x: 28, y: 58 }],
    entrance: { x: 50, y: 58, side: "bottom" },
  },
};

function RoomMap({ type, selectedRoom, onSelect }) {
  const config = ROOM_MAP_CONFIG[type];

  if (!config) return null;

  const entrance = config.entrance;
  const bottomEntrance = entrance.side === "bottom";
  const gapFrom = entrance.x - 5;
  const gapTo = entrance.x + 5;

  return (
    <div className="mt-6 overflow-x-auto">
      <div className="relative mx-auto aspect-[100/64] w-full min-w-[480px] max-w-[560px] border-l-[3px] border-r-[3px] border-t-[3px] border-[#D9D9D9] bg-[#F7F7F7]">
        {/* Dinding bawah dengan celah pintu */}
        {bottomEntrance ? (
          <>
            <div
              className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
              style={{ left: 0, bottom: 0, width: `${gapFrom}%` }}
            />
            <div
              className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
              style={{ left: `${gapTo}%`, bottom: 0, width: `${100 - gapTo}%` }}
            />
          </>
        ) : (
          <>
            <div
              className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
              style={{ left: 0, bottom: 0, width: "100%" }}
            />
            <div
              className="pointer-events-none absolute -left-[3px] w-[3px] bg-white"
              style={{ top: planPct(entrance.y - 4), height: planPct(8) }}
            />
          </>
        )}

        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-xs text-gray-500"
          style={{
            left: bottomEntrance ? `${entrance.x}%` : "8%",
            top: bottomEntrance ? "94%" : planPct(entrance.y),
          }}
        >
          Pintu
        </span>

        {/* Area ruangan */}
        {config.rooms.map((area) => {
          const status = ROOM_STATUS[area.code] ?? "available";
          const selectable = status === "available";
          const selected = selectedRoom === area.code;

          return (
            <button
              key={area.code}
              type="button"
              disabled={!selectable}
              aria-pressed={selected}
              aria-label={`${area.code} - ${ROOM_STATUS_LABEL[status]}`}
              onClick={() => onSelect(area.code)}
              style={{
                left: `${area.x}%`,
                top: planPct(area.y),
                width: `${area.w}%`,
                height: planPct(area.h),
              }}
              className={`absolute flex items-center justify-center rounded-lg border text-[11px] font-medium font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/50 focus-visible:ring-offset-1 md:text-sm ${!selectable
                  ? "cursor-not-allowed border-[#F3B9B9] bg-[#FDE2E2] text-[#B45454]"
                  : selected
                    ? "border-[#5FBF8A] bg-[#DDF7E8] text-[#1F7A4D]"
                    : "border-gray-300 bg-white text-gray-600 hover:border-[#5B3FD9] hover:text-[#5B3FD9]"
                }`}
            >
              {area.code}
            </button>
          );
        })}
      </div>
    </div>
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
      <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <h2 className="text-2xl font-bold text-black">{room.nama}</h2>
        <div className="mb-4 mt-2 border-t border-gray-200" />

        {/* Kotak abu-abu 1 */}
        <div className="rounded-xl bg-[#F7F7F7] p-5">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-black">
            <Icon icon="lucide:users" className="h-6 w-6 text-[#2D1F7A]" />
            {getCapacityLabel(room)}
          </p>
          <p className="mt-4">
            <span className="text-2xl font-medium text-black">
              IDR {formatPrice(room.harga)}
            </span>
            <span className="ml-1 text-xs text-gray-500">
              {room.priceUnit || "/jam/meja"}
            </span>
          </p>
        </div>

        {/* Kotak abu-abu 2 */}
        <div className="mt-3 rounded-xl bg-[#F7F7F7] p-5">
          <h3 className="text-sm font-normal text-black">
            Waktu dan {selectionLabel}
          </h3>
          <div className="mt-3 space-y-2">
            <div className="rounded-lg bg-white px-4 py-2.5 text-sm text-black">
              {formatDateDisplay(date) || "-"}
            </div>
            <div className="flex items-stretch gap-2">
              <div className="flex flex-1 items-center justify-center rounded-lg bg-white px-3 py-2.5 text-sm text-black">
                {formatHourLabel(startTime)} - {formatHourLabel(endTime)}
              </div>
              <div className="flex w-16 items-center justify-center rounded-lg bg-white text-sm text-black">
                {selectedSeat || "-"}
              </div>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F7F7F7] px-4 py-3">
          <span className="text-sm text-black">Total</span>
          <span className="text-xl font-medium text-black">
            IDR {formatPrice(total)}
          </span>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onContinue}
            disabled={!canContinue}
            className={`inline-flex items-center justify-center rounded-lg px-6 py-2.5 text-sm font-semibold font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2 ${
              canContinue
                ? "bg-[#5B3FD9] text-white hover:bg-[#4A32B8]"
                : "cursor-not-allowed bg-gray-200 text-gray-500"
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
  const room = location.state?.room ?? findByRoomId(id);

  const [date, setDate] = useState(() => startOfDay(new Date()));
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("12:00");
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [services, setServices] = useState([]);

  if (!room) {
    return <Navigate to="/ruangan" replace />;
  }

  const mapType = ROOM_MAP_TYPE_BY_ROOM_ID[room.id];

  const startHour = hourOf(startTime);
  const endHour = hourOf(endTime);
  const duration = endHour - startHour;
  const isValidTime = duration > 0;
  // Total = harga x durasi jam
  const total = isValidTime ? room.harga * duration : 0;
  const canContinue = Boolean(selectedSeat) && isValidTime;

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

  const handleSeatSelect = (seatId) => {
    if (OCCUPIED_SEATS.includes(seatId)) return;
    setSelectedSeat(seatId);
  };

  const handleRoomSelect = (roomCode) => {
    if ((ROOM_STATUS[roomCode] ?? "available") !== "available") return;
    setSelectedSeat(roomCode);
  };

  const handleServiceToggle = (serviceId) => {
    setServices((current) =>
      current.includes(serviceId)
        ? current.filter((item) => item !== serviceId)
        : [...current, serviceId],
    );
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
        selectedSeat,
        services,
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
            <div className="rounded-xl border border-gray-200 bg-white px-5 py-4 sm:px-6 sm:py-5">
              <h3 className="pb-4 text-2xl font-bold text-black">{room.nama}</h3>
              <p className="flex items-center gap-2.5 text-sm font-semibold text-black">
                <Icon icon="lucide:users" className="h-6 w-6 text-[#2D1F7A]" />
                {getCapacityLabel(room)}
              </p>
              <p className="pt-2">
                <span className="text-lg font-medium text-black">
                  IDR {formatPrice(room.harga)}
                </span>
                <span className="ml-1 text-xs text-gray-500">
                  {room.priceUnit || "/jam/meja"}
                </span>
              </p>
            </div>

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
                    <DatePicker value={date} onChange={setDate} />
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
                      />

                      <span className="text-gray-500">–</span>

                      <HourDropdown
                        ariaLabel="Jam selesai"
                        value={endTime}
                        onChange={setEndTime}
                        isOptionDisabled={(time) => hourOf(time) <= startHour}
                      />
                    </div>
                    {!isValidTime && (
                      <p className="mt-2 text-xs text-red-500">
                        Jam selesai harus lebih besar dari jam mulai.
                      </p>
                    )}
                  </div>
                </div>

                {/* Denah meja (Individual Desk) atau denah area ruangan */}
                {mapType ? (
                  <RoomMap
                    type={mapType}
                    selectedRoom={selectedSeat}
                    onSelect={handleRoomSelect}
                  />
                ) : (
                  <SeatMap
                    selectedSeat={selectedSeat}
                    onSelect={handleSeatSelect}
                  />
                )}
              </div>
            </section>

            {/* C. Layanan Tambahan */}
            <section>
              <h2 className="mb-3 text-[21px] font-bold text-black">
                Layanan Tambahan
              </h2>
              {/* TODO: harga layanan tambahan */}
              <div className="grid grid-cols-2 gap-3">
                {SERVICE_OPTIONS.map((service) => {
                  const active = services.includes(service.id);

                  return (
                    <button
                      key={service.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleServiceToggle(service.id)}
                      className={`flex items-center justify-start gap-3 rounded-lg border px-4 py-3 text-base font-normal font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2 ${active
                          ? "border-[#5B3FD9] bg-[#F1EEFF] text-[#5B3FD9]"
                          : "border-gray-300 bg-white text-black hover:border-[#5B3FD9]/60"
                        }`}
                    >
                    <span className="flex h-[25px] w-[25px] shrink-0 items-center justify-center">
                      <ServiceIcon name={service.icon} />
                    </span>
                      {service.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* D. Catatan Reservasi */}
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
                    <p>
                      Pemesanan yang sudah dikonfirmasi tidak dapat dibatalkan.
                    </p>
                    <p>
                      Pembayaran yang sudah dilakukan tidak dapat dikembalikan.
                    </p>
                    <p>
                      Pemesanan yang tidak dihadiri tetap dihitung terpakai.
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <h3 className="text-base font-bold text-black">
                    Penggunaan Ruangan
                  </h3>
                  <div className="mt-2 space-y-1 text-sm leading-relaxed text-gray-700">
                    <p>
                      Meja yang sudah dipesan tidak dapat ditukar dengan meja
                      lain.
                    </p>
                    <p>
                      Jadwal dan meja yang dipilih saat pemesanan berlaku sampai
                      sesi selesai.
                    </p>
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
            selectedSeat={selectedSeat}
            total={total}
            canContinue={canContinue}
            onContinue={handleContinue}
            selectionLabel={mapType ? "Ruangan" : "Meja"}
          />
        </div>
      </div>
    </div>
  );
}
