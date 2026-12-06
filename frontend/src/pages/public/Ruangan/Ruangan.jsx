import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { formatPrice, rooms } from "../../../data/rooms.js";

// ============================================================
// Halaman Ruangan — MeeThink (platform reservasi ruang belajar/kerja)
// Dirender di dalam PublicLayout yang SUDAH merender <Header /> dan
// <Footer />, jadi tidak perlu di-import di sini.
// Semua data dummy ada di bagian atas supaya mudah diganti nanti.
// Tanpa API/fetch/backend — filter semua client-side.
// ============================================================

/* ---------------- Konstanta ---------------- */

// Warna brand MeeThink
const PRIMARY_TEXT = "text-[#5B3FD9]";
const PRIMARY_BG = "bg-bright-purple";
const PRIMARY_BG_HOVER = "hover:bg-[#4A32B8]";
const PRIMARY_BORDER = "border-[#5B3FD9]";

const KATEGORI_OPTIONS = ["Semua", "Individu", "Kelompok", "Meeting"];

const FASILITAS_OPTIONS = [
  "Partisi Privasi",
  "Ruang Tertutup",
  "Whiteboard",
  "Proyektor / Layar TV",
  "Speaker dan Mikrofon",
  "Video Conference",
  "Meja Fleksibel",
];

// Ikon 4 kotak fasilitas pada kartu
const CARD_FACILITY_ICONS = [
  { name: "snowflake", label: "AC" },
  { name: "wifi", label: "WiFi" },
  { name: "cup", label: "Minuman" },
  { name: "printer", label: "Printer" },
];

const KAPASITAS_MIN = 1;
const KAPASITAS_MAX = 30;
const KAPASITAS_DEFAULT_MIN = 1;
const KAPASITAS_DEFAULT_MAX = 30;

/* ---------------- Helper ---------------- */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function CardFacilityIcon({ name }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className: "h-[18px] w-[18px]",
    "aria-hidden": true,
  };

  switch (name) {
    case "snowflake":
      return (
        <svg {...common}>
          <path d="m10 20-1.25-2.5L6 18" />
          <path d="M10 4 8.75 6.5 6 6" />
          <path d="m14 20 1.25-2.5L18 18" />
          <path d="m14 4 1.25 2.5L18 6" />
          <path d="m17 21-3-6h-4" />
          <path d="m17 3-3 6 1.5 3" />
          <path d="M2 12h6.5L10 9" />
          <path d="m20 10-1.5 2 1.5 2" />
          <path d="M22 12h-6.5L14 15" />
          <path d="m4 10 1.5 2L4 14" />
          <path d="m7 21 3-6-1.5-3" />
          <path d="m7 3 3 6h4" />
        </svg>
      );
        case "wifi":
      return (
        <svg {...common} strokeWidth={2.5}>
          <path d="M3 9.3a13 13 0 0 1 18 0" />
          <path d="M6.8 13a7.6 7.6 0 0 1 10.4 0" />
          <circle cx="12" cy="17.6" r="1.4" />
        </svg>
      );
      case "cup":
      return (
        <svg {...common}>
          <path d="M6.3 9.6 6.8 6h10.4l.5 3.6z" />
          <path d="M7.1 9.6 8.2 19.6a1.4 1.4 0 0 0 1.4 1.2h4.8a1.4 1.4 0 0 0 1.4-1.2l1.1-10" />
          <path d="m13 6 2.2-3.2" />
        </svg>
      );
    case "printer":
      return (
        <svg {...common}>
          <path d="M7 9V3.5h10V9" />
          <path d="M7 17.5H5a1.5 1.5 0 0 1-1.5-1.5v-5A2 2 0 0 1 5.5 9h13a2 2 0 0 1 2 2v5a1.5 1.5 0 0 1-1.5 1.5h-2" />
          <path d="M7 14h10v6.5H7z" />
          <circle cx="17" cy="11.7" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return null;
  }
}

/* ---------------- Hero Section ---------------- */

function HeroSection({ onLihatRuangan }) {
  return (
    <section className="relative w-full overflow-hidden bg-white">
      {/* Foto: setinggi hero, menempel di kanan */}
      <img
        src="/images/Background.png"
        alt="Ruang belajar MeeThink"
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-auto max-w-none object-cover object-right md:block"
      />

      <div className="relative flex min-h-[460px] items-center px-6 py-12 md:min-h-[520px] lg:min-h-[640px] lg:px-[4%]">
        <div className="text-left">
          <h1 className="text-4xl font-semibold leading-tight tracking-tighter text-black sm:text-5xl lg:text-6xl">
            Temukan Ruang yang <span className={PRIMARY_TEXT}>Tepat</span>
            <br />
            untuk Setiap Aktivitas
          </h1>
          <p className="mt-4 max-w-150 text-sm font-medium leading-snug text-black/60 md:text-base">
            Pilih ruang sesuai kebutuhanmu, mulai dari belajar mandiri,
            berdiskusi bersama, hingga mengadakan pertemuan dalam suasana yang
            nyaman.
          </p>
          <button
            type="button"
            onClick={onLihatRuangan}
            className={`mt-6 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold text-white transition-colors ${PRIMARY_BG} ${PRIMARY_BG_HOVER}`}
          >
            Lihat Ruangan
          </button>
        </div>
      </div>
    </section>
  );
}
/* ---------------- Sidebar Filter ---------------- */

function RoomFilter({
  search,
  onSearchChange,
  kategori,
  onKategoriChange,
  kapasitasMin,
  kapasitasMax,
  onKapasitasMinChange,
  onKapasitasMaxChange,
  selectedFasilitas,
  onFasilitasToggle,
  onReset,
}) {
  const [kategoriOpen, setKategoriOpen] = useState(false);
  const [kapasitasOpen, setKapasitasOpen] = useState(false);
  const [fasilitasOpen, setFasilitasOpen] = useState(false);

  const range = KAPASITAS_MAX - KAPASITAS_MIN;
  const minPct = ((kapasitasMin - KAPASITAS_MIN) / range) * 100;
  const maxPct = ((kapasitasMax - KAPASITAS_MIN) / range) * 100;

  const handleMinRange = (e) => {
    const value = clamp(Number(e.target.value), KAPASITAS_MIN, kapasitasMax);
    onKapasitasMinChange(value);
  };

  const handleMaxRange = (e) => {
    const value = clamp(Number(e.target.value), kapasitasMin, KAPASITAS_MAX);
    onKapasitasMaxChange(value);
  };

  const handleMinNumber = (e) => {
    const raw = e.target.value;
    if (raw === "") return;
    const value = Number(raw);
    if (Number.isNaN(value)) return;
    onKapasitasMinChange(clamp(Math.round(value), KAPASITAS_MIN, kapasitasMax));
  };

  const handleMaxNumber = (e) => {
    const raw = e.target.value;
    if (raw === "") return;
    const value = Number(raw);
    if (Number.isNaN(value)) return;
    onKapasitasMaxChange(clamp(Math.round(value), kapasitasMin, KAPASITAS_MAX));
  };

  const panelClass = "flow-root rounded-xl bg-[#F8F8F8]";
  const panelHeaderClass =
    "flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-[#565656]";

  const rangeInputClass = [
    // tinggi input = tinggi thumb (16px), dipusatkan secara vertikal
    "pointer-events-none absolute left-0 top-1/2 m-0 h-4 w-full -translate-y-1/2 appearance-none bg-transparent",
    // track transparan setinggi thumb supaya thumb pas di tengah bar
    "[&::-webkit-slider-runnable-track]:h-4",
    "[&::-webkit-slider-runnable-track]:bg-transparent",
    "[&::-moz-range-track]:h-4",
    "[&::-moz-range-track]:bg-transparent",
    // thumb
    "[&::-webkit-slider-thumb]:pointer-events-auto",
    "[&::-webkit-slider-thumb]:h-4",
    "[&::-webkit-slider-thumb]:w-4",
    "[&::-webkit-slider-thumb]:appearance-none",
    "[&::-webkit-slider-thumb]:rounded-full",
    "[&::-webkit-slider-thumb]:border-2",
    "[&::-webkit-slider-thumb]:border-white",
    "[&::-webkit-slider-thumb]:bg-[#5B3FD9]",
    "[&::-webkit-slider-thumb]:shadow",
    "[&::-webkit-slider-thumb]:cursor-pointer",
    "[&::-moz-range-thumb]:pointer-events-auto",
    "[&::-moz-range-thumb]:h-4",
    "[&::-moz-range-thumb]:w-4",
    "[&::-moz-range-thumb]:rounded-full",
    "[&::-moz-range-thumb]:border-2",
    "[&::-moz-range-thumb]:border-white",
    "[&::-moz-range-thumb]:bg-[#5B3FD9]",
    "[&::-moz-range-thumb]:cursor-pointer",
  ].join(" ");

  return (
    <aside className="w-full space-y-4 lg:w-[300px]">
      <div className="flex flex-col gap-2">
        {/* a. Baris atas: Filter + reset */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex flex-1 items-center gap-2 rounded-xl border border-black/25 px-4 py-2.5 text-sm font-semibold text-gray-800 transition-colors hover:border-[#5B3FD9] hover:text-[#5B3FD9]"
          >
            <div className="flex gap-1 justify-center items-center">
              <Icon
                icon="coolicons:list-filter-fill-sharp"
                className="h-auto w-5"
              />
              Filter
            </div>
          </button>
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset filter"
            title="Reset filter"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/25 bg-white transition-colors hover:border-[#5B3FD9] ${PRIMARY_TEXT}`}
          >
            <Icon icon="codicon:debug-restart" className="h-4 w-4" />
          </button>
        </div>

        {/* b. Input pencarian */}
        <div className="relative">
          <Icon
            icon="akar-icons:search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/25"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari ruangan..."
            aria-label="Cari ruangan"
            className="w-full rounded-xl border border-black/25 bg-white py-2.5 pl-10 pr-4 text-sm text-[#707070] placeholder:text-[#707070] focus:border-[#5B3FD9] focus:outline-none focus:ring-2 focus:ring-[#5B3FD9]/20"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {/* c. Panel Kategori */}
        <div className={panelClass}>
          <button
            type="button"
            aria-expanded={kategoriOpen}
            onClick={() => setKategoriOpen((open) => !open)}
            className={panelHeaderClass}
          >
            <span>Kategori</span>
            <Icon
              icon="lucide:chevron-down"
              className={`h-4 w-4 text-gray-500 transition-transform ${
                kategoriOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {kategoriOpen && (
            <div className="flex flex-wrap gap-2 p-4 m-1 mt-0 mb-1 bg-white rounded-xl">
              {KATEGORI_OPTIONS.map((option) => {
                const active = kategori === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onKategoriChange(option)}
                    className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? `${PRIMARY_BORDER} ${PRIMARY_BG} text-white`
                        : "border-black/25 bg-white text-black/60 hover:border-gray-400"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* d. Panel Kapasitas */}
        <div className={panelClass}>
          <button
            type="button"
            aria-expanded={kapasitasOpen}
            onClick={() => setKapasitasOpen((open) => !open)}
            className={panelHeaderClass}
          >
            <span>Kapasitas</span>
            <Icon
              icon="lucide:chevron-down"
              className={`h-4 w-4 text-gray-500 transition-transform ${
                kapasitasOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {kapasitasOpen && (
            <div className="p-4 m-1 mt-0 mb-1 bg-white rounded-xl">
              {/* Slider dua handle */}
              <div className="relative mt-3 h-5">
                {/* Track visual: diinset 8px (setengah lebar thumb) supaya sejajar dengan thumb */}
                <div className="pointer-events-none absolute inset-x-2 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gray-200">
                  {/* bagian aktif antara dua handle */}
                  <div
                    className="absolute h-1 rounded-full bg-[#5B3FD9]"
                    style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
                  />
                  {/* titik-titik step */}
                  <div className="absolute inset-0 flex items-center justify-between">
                    {Array.from({ length: 9 }).map((_, i) => {
                      const pct = (i / 8) * 100;
                      const active = pct >= minPct && pct <= maxPct;
                      return (
                        <span
                          key={i}
                          className={`h-1.5 w-1.5 rounded-full ${
                            active ? "bg-[#5B3FD9]" : "bg-gray-300"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <input
                  type="range"
                  min={KAPASITAS_MIN}
                  max={KAPASITAS_MAX}
                  step={1}
                  value={kapasitasMin}
                  onChange={handleMinRange}
                  aria-label="Kapasitas minimum"
                  className={`${rangeInputClass} ${
                    kapasitasMin > (KAPASITAS_MIN + KAPASITAS_MAX) / 2
                      ? "z-20"
                      : "z-10"
                  }`}
                />
                <input
                  type="range"
                  min={KAPASITAS_MIN}
                  max={KAPASITAS_MAX}
                  step={1}
                  value={kapasitasMax}
                  onChange={handleMaxRange}
                  aria-label="Kapasitas maksimum"
                  className={`${rangeInputClass} z-10`}
                />
              </div>

              {/* Kotak angka kecil di ujung kiri & kanan */}
              <div className="mt-4 flex items-center justify-between">
                <input
                  type="number"
                  min={KAPASITAS_MIN}
                  max={KAPASITAS_MAX}
                  value={kapasitasMin}
                  onChange={handleMinNumber}
                  aria-label="Kapasitas minimum"
                  className="h-9 w-14 rounded-full border border-gray-300 bg-white text-center text-sm font-[inherit] text-gray-900 focus:border-[#5B3FD9] focus:outline-none focus:ring-2 focus:ring-[#5B3FD9]/20 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <input
                  type="number"
                  min={KAPASITAS_MIN}
                  max={KAPASITAS_MAX}
                  value={kapasitasMax}
                  onChange={handleMaxNumber}
                  aria-label="Kapasitas maksimum"
                  className="h-9 w-14 rounded-full border border-gray-300 bg-white text-center text-sm font-[inherit] text-gray-900 focus:border-[#5B3FD9] focus:outline-none focus:ring-2 focus:ring-[#5B3FD9]/20 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* e. Panel Fasilitas */}
        <div className={panelClass}>
          <button
            type="button"
            aria-expanded={fasilitasOpen}
            onClick={() => setFasilitasOpen((open) => !open)}
            className={panelHeaderClass}
          >
            <span>Fasilitas</span>
            <Icon
              icon="lucide:chevron-down"
              className={`h-4 w-4 text-gray-500 transition-transform ${
                fasilitasOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          {fasilitasOpen && (
            <div className="space-y-2.5 p-4 m-1 mt-0 mb-1 bg-white rounded-xl">
              {FASILITAS_OPTIONS.map((fasilitas) => {
                const checked = selectedFasilitas.includes(fasilitas);
                return (
                  <label
                    key={fasilitas}
                    className="flex cursor-pointer items-center gap-3 text-sm text-gray-700"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onFasilitasToggle(fasilitas)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-white transition-colors ${
                        checked
                          ? `${PRIMARY_BORDER} ${PRIMARY_BG}`
                          : "border-gray-300 bg-white"
                      }`}
                    >
                      {checked && (
                        <Icon icon="lucide:check" className="h-3.5 w-3.5" />
                      )}
                    </span>
                    {fasilitas}
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

/* ---------------- Kartu Ruangan ---------------- */

function RoomCard({ room, onOpen }) {
  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen();
    }
  };

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={handleKeyDown}
      className="flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40"
    >
      {/* Gambar 16:9 */}
      <div className="aspect-video w-full overflow-hidden rounded-t-xl bg-gray-100">
        {room.imageUrl ? (
          <img
            src={room.imageUrl}
            alt={room.nama}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-gray-100" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {/* Nama + deskripsi */}
        <h3 className="text-lg font-semibold text-gray-900">{room.nama}</h3>
        <p className="mt-1 text-sm text-gray-500">{room.deskripsi}</p>

        {/* Kapasitas */}
        <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
          <Icon icon="lucide:users" className={`h-4 w-4 ${PRIMARY_TEXT}`} />
          {room.kapasitasMin === room.kapasitasMax
            ? `${room.kapasitasMin} orang`
            : `${room.kapasitasMin}-${room.kapasitasMax} orang`}
        </p>

        {/* Baris 4 kotak kecil ikon fasilitas */}
        <div className="mt-3 flex items-center gap-2.5">
          {CARD_FACILITY_ICONS.map((facility) => (
            <span
              key={facility.name}
              title={facility.label}
              aria-label={facility.label}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-gray-300 bg-white text-[#2D1F7A]"
            >
              <CardFacilityIcon name={facility.name} />
            </span>
          ))}
        </div>

        {/* Bagian bawah: harga + tombol Lihat */}
        <div className="mt-4 flex items-end justify-between gap-3 border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs text-gray-500">Mulai dari</p>
            <p className="text-base font-bold text-gray-900">
              IDR {formatPrice(room.harga)}
              <span className="ml-1 text-xs font-normal text-gray-500">
                {room.priceUnit}
              </span>
            </p>
          </div>
          <button
            type="button"
            className={`inline-flex items-center justify-center rounded-xl px-5 py-2 text-sm font-semibold text-white transition-colors ${PRIMARY_BG} ${PRIMARY_BG_HOVER}`}
          >
            Lihat
          </button>
        </div>
      </div>
    </article>
  );
}

/* ---------------- Halaman ---------------- */

export default function Ruangan() {
  const navigate = useNavigate();
  const roomsSectionRef = useRef(null);

  // State filter
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [kapasitasMin, setKapasitasMin] = useState(KAPASITAS_DEFAULT_MIN);
  const [kapasitasMax, setKapasitasMax] = useState(KAPASITAS_DEFAULT_MAX);
  const [selectedFasilitas, setSelectedFasilitas] = useState([]);

  // min tidak pernah melebihi max
  const handleKapasitasMinChange = (value) => {
    setKapasitasMin(clamp(value, KAPASITAS_MIN, kapasitasMax));
  };

  const handleKapasitasMaxChange = (value) => {
    setKapasitasMax(clamp(value, kapasitasMin, KAPASITAS_MAX));
  };

  const handleFasilitasToggle = (fasilitas) => {
    setSelectedFasilitas((current) =>
      current.includes(fasilitas)
        ? current.filter((item) => item !== fasilitas)
        : [...current, fasilitas],
    );
  };

  const resetFilters = () => {
    setSearch("");
    setKategori("Semua");
    setKapasitasMin(KAPASITAS_DEFAULT_MIN);
    setKapasitasMax(KAPASITAS_DEFAULT_MAX);
    setSelectedFasilitas([]);
  };

  // Filter client-side
  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rooms.filter((room) => {
      const matchSearch = room.nama.toLowerCase().includes(query);
      const matchKategori = kategori === "Semua" || room.kategori === kategori;
      const matchKapasitas =
        room.kapasitasMax >= kapasitasMin && room.kapasitasMin <= kapasitasMax;
      const matchFasilitas = selectedFasilitas.every((fasilitas) =>
        room.fasilitas.includes(fasilitas),
      );
      return matchSearch && matchKategori && matchKapasitas && matchFasilitas;
    });
  }, [search, kategori, kapasitasMin, kapasitasMax, selectedFasilitas]);

  const scrollToRooms = () => {
    roomsSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const openRoomDetail = (room) => {
    navigate(`/ruangan/${room.id}`, { state: { room } });
  };

  return (
    <div className="w-full bg-white font-sans text-gray-900">
      {/* 1. Hero */}
      <HeroSection onLihatRuangan={scrollToRooms} />

      {/* 2. Daftar ruangan */}
      <section
        ref={roomsSectionRef}
        id="daftar-ruangan"
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <div className="text-left">
          <h2 className="text-3xl font-semibold tracking-tight text-black sm:text-[32px]">
            Ruangan
          </h2>
          <p className="mt-1 text-sm text-gray-700 sm:text-base">
            Pilih ruangan yang sesuai dengan kebutuhan dan aktivitasmu.
          </p>
        </div>

        {/* Layout: sidebar kiri + grid kanan */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Sidebar filter */}
          <RoomFilter
            search={search}
            onSearchChange={setSearch}
            kategori={kategori}
            onKategoriChange={setKategori}
            kapasitasMin={kapasitasMin}
            kapasitasMax={kapasitasMax}
            onKapasitasMinChange={handleKapasitasMinChange}
            onKapasitasMaxChange={handleKapasitasMaxChange}
            selectedFasilitas={selectedFasilitas}
            onFasilitasToggle={handleFasilitasToggle}
            onReset={resetFilters}
          />

          {/* Grid kartu */}
          <div>
            {filteredRooms.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
                <Icon icon="lucide:search" className="h-8 w-8 text-gray-400" />
                <p className="mt-4 text-lg font-semibold text-gray-900">
                  Ruangan tidak ditemukan
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Coba ubah kata kunci pencarian atau sesuaikan filter kategori,
                  kapasitas, dan fasilitas.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className={`mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors hover:bg-gray-50 ${PRIMARY_BORDER} ${PRIMARY_TEXT}`}
                >
                  <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
                  Reset filter
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredRooms.map((room) => (
                  <RoomCard
                    key={room.id}
                    room={room}
                    onOpen={() => openRoomDetail(room)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
