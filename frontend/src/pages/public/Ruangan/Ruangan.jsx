import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { apiRequest } from "../../../context/api.js";
import { formatPrice } from "../../../data/rooms.js";
import {
  urlGambarDrive,
  tanganiErrorGambar,
} from "../../../utils/urlGambar.js";
import ruanganKosongImage from "../../../assets/img/ruangan-kosong.png";

// ============================================================
// Halaman Ruangan — MeeThink (platform reservasi ruang belajar/kerja)
// Dirender di dalam PublicLayout yang SUDAH merender <Header /> dan
// <Footer />, jadi tidak perlu di-import di sini.
// Data ruangan diambil dari API publik dan filter dilakukan client-side.
// ============================================================

/* ---------------- Konstanta ---------------- */

// Warna brand MeeThink
const PRIMARY_TEXT = "text-[#5B3FD9]";
const PRIMARY_BG = "bg-bright-purple";
const PRIMARY_BG_HOVER = "hover:bg-[#4A32B8]";
const PRIMARY_BORDER = "border-[#5B3FD9]";

const FALLBACK_ROOM_IMAGE = "/images/individualroom.jpg";

const KAPASITAS_MIN = 1;
const KAPASITAS_MAX = 30;
const KAPASITAS_DEFAULT_MIN = 1;
const KAPASITAS_DEFAULT_MAX = 30;

/* ---------------- Helper ---------------- */

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function mapRuangan(item) {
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

  const capacityMax = Number(item?.capacity_max) || 0;
  const caption = String(item?.caption ?? "").trim();
  const description = String(item?.description ?? "").trim();
  const shortDescription = caption || description;
  const jenisName = String(item?.jenis_name ?? "").trim();
  const aturanPenggunaan = (
    Array.isArray(item?.aturan_penggunaan) ? item.aturan_penggunaan : []
  )
    .map((aturan) =>
      String(
        typeof aturan === "string" ? aturan : (aturan?.aturan ?? ""),
      ).trim(),
    )
    .filter(Boolean);

  return {
    id: String(item?.id ?? ""),
    nama: String(item?.name ?? "").trim(),
    caption,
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

/* ---------------- Hero Section ---------------- */

function HeroSection({ onLihatRuangan }) {
  return (
    <section className="relative w-full overflow-hidden bg-white">
      {/* Foto hero sebagai background full-cover (pola sama seperti Beranda):
          teks berada di atas gambar lewat container relative di bawah.
          Mobile: gambar menutupi seluruh hero, subjek digeser ke kanan.
          md+: gambar setinggi hero menempel di kanan seperti semula. */}
      <img
        src="/images/Background.png"
        alt="Ruang belajar MeeThink"
        className="pointer-events-none absolute inset-0 h-full w-full max-w-none object-cover object-[68%_center] md:left-auto md:w-auto md:object-right"
      />
      {/* Gradasi putih khusus mobile: menipiskan gambar di sisi kiri
          (area teks) agar tulisan tetap terbaca, sisi kanan dibiarkan jelas. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/20 md:hidden"
      />

      <div className="relative flex min-h-[460px] items-center px-6 py-12 md:min-h-[520px] lg:min-h-[520px] lg:px-[4%] xl:min-h-[640px]">
        <div className="w-full text-left md:w-auto">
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
  kategoriOptions,
  kapasitasMin,
  kapasitasMax,
  kapasitasSliderMax = KAPASITAS_MAX,
  onKapasitasMinChange,
  onKapasitasMaxChange,
  selectedFasilitas,
  onFasilitasToggle,
  fasilitasOptions,
  onReset,
}) {
  const [kategoriOpen, setKategoriOpen] = useState(false);
  const [kapasitasOpen, setKapasitasOpen] = useState(false);
  const [fasilitasOpen, setFasilitasOpen] = useState(false);

  const range = kapasitasSliderMax - KAPASITAS_MIN;
  const minPct = ((kapasitasMin - KAPASITAS_MIN) / range) * 100;
  const maxPct = ((kapasitasMax - KAPASITAS_MIN) / range) * 100;

  const handleMinRange = (e) => {
    const value = clamp(Number(e.target.value), KAPASITAS_MIN, kapasitasMax);
    onKapasitasMinChange(value);
  };

  const handleMaxRange = (e) => {
    const value = clamp(
      Number(e.target.value),
      kapasitasMin,
      kapasitasSliderMax,
    );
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
    onKapasitasMaxChange(
      clamp(Math.round(value), kapasitasMin, kapasitasSliderMax),
    );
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
    <aside className="w-full space-y-4 lg:w-[260px] xl:w-[300px]">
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
              className={`h-4 w-4 text-gray-500 transition-transform duration-300 ease-in-out ${
                kategoriOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          <div
            className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
              kategoriOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div
              className={`min-h-0 overflow-hidden transition-all duration-300 ease-in-out ${
                kategoriOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
              }`}
            >
            <div className="flex flex-wrap gap-2 p-4 m-1 mt-0 mb-1 bg-white rounded-xl">
              {kategoriOptions.map((option) => {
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
            </div>
          </div>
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
              className={`h-4 w-4 text-gray-500 transition-transform duration-300 ease-in-out ${
                kapasitasOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          <div
            className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
              kapasitasOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div
              className={`min-h-0 overflow-hidden transition-all duration-300 ease-in-out ${
                kapasitasOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
              }`}
            >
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
                  max={kapasitasSliderMax}
                  step={1}
                  value={kapasitasMin}
                  onChange={handleMinRange}
                  aria-label="Kapasitas minimum"
                  className={`${rangeInputClass} ${
                    kapasitasMin > (KAPASITAS_MIN + kapasitasSliderMax) / 2
                      ? "z-20"
                      : "z-10"
                  }`}
                />
                <input
                  type="range"
                  min={KAPASITAS_MIN}
                  max={kapasitasSliderMax}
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
                  max={kapasitasSliderMax}
                  value={kapasitasMin}
                  onChange={handleMinNumber}
                  aria-label="Kapasitas minimum"
                  className="h-9 w-14 rounded-full border border-gray-300 bg-white text-center text-sm font-[inherit] text-gray-900 focus:border-[#5B3FD9] focus:outline-none focus:ring-2 focus:ring-[#5B3FD9]/20 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <input
                  type="number"
                  min={KAPASITAS_MIN}
                  max={kapasitasSliderMax}
                  value={kapasitasMax}
                  onChange={handleMaxNumber}
                  aria-label="Kapasitas maksimum"
                  className="h-9 w-14 rounded-full border border-gray-300 bg-white text-center text-sm font-[inherit] text-gray-900 focus:border-[#5B3FD9] focus:outline-none focus:ring-2 focus:ring-[#5B3FD9]/20 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
              </div>
            </div>
            </div>
          </div>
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
              className={`h-4 w-4 text-gray-500 transition-transform duration-300 ease-in-out ${
                fasilitasOpen ? "rotate-180" : ""
              }`}
            />
          </button>
          <div
            className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
              fasilitasOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div
              className={`min-h-0 overflow-hidden transition-all duration-300 ease-in-out ${
                fasilitasOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
              }`}
            >
            <div className="space-y-2.5 p-4 m-1 mt-0 mb-1 bg-white rounded-xl">
              {fasilitasOptions.length === 0 ? (
                <p className="text-sm text-gray-500">Belum ada fasilitas.</p>
              ) : (
                fasilitasOptions.map((fasilitas) => {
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
                })
              )}
            </div>
            </div>
          </div>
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
      className="flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-left transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40"
    >
      {/* Gambar 16:9 */}
      <div className="aspect-video w-full overflow-hidden rounded-t-xl bg-gray-100">
        {room.imageUrl ? (
          <img
            src={urlGambarDrive(room.imageUrl)}
            alt={room.nama}
            onError={tanganiErrorGambar}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="h-full w-full bg-gray-100" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-col gap-2">
          {/* Nama + caption */}
          <h3 className="text-lg font-semibold text-gray-900">{room.nama}</h3>
          {room.caption && (
            <p className="mt-1 text-sm text-gray-500">{room.caption}</p>
          )}
        </div>

        {/* Grup bawah selalu menempel di dasar card agar semua card
            sejajar tingginya walaupun caption berbeda panjang */}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          {/* Kapasitas */}
          <p className="flex items-center gap-2 text-sm text-gray-600">
            <Icon icon="lucide:users" className={`h-4 w-4 ${PRIMARY_TEXT}`} />
            {room.kapasitasMin === room.kapasitasMax
              ? `${room.kapasitasMin} orang`
              : `${room.kapasitasMin}-${room.kapasitasMax} orang`}
          </p>

          {/* Baris ikon fasilitas: satu baris, bisa digeser horizontal bila
              melebihi lebar card; tepi kanan memudar sebagai penanda. */}
          {room.fasilitasDetail.length > 0 && (
            <div className="relative">
              <div className="flex items-center gap-2.5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {room.fasilitasDetail.map((facility) => (
                  <span
                    key={`${facility.id}-${facility.name}`}
                    title={facility.name}
                    aria-label={facility.name}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-300 bg-white text-[#2D1F7A]"
                  >
                    <Icon
                      icon={
                        facility.icon?.includes(":")
                          ? facility.icon
                          : "lucide:check"
                      }
                      className="h-[18px] w-[18px]"
                    />
                  </span>
                ))}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent"
              />
            </div>
          )}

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
      </div>
    </article>
  );
}

/* ---------------- Halaman ---------------- */

export default function Ruangan() {
  const navigate = useNavigate();
  const roomsSectionRef = useRef(null);

  const [roomList, setRoomList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // State filter
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [kapasitasMin, setKapasitasMin] = useState(KAPASITAS_DEFAULT_MIN);
  const [kapasitasMax, setKapasitasMax] = useState(KAPASITAS_DEFAULT_MAX);
  const [selectedFasilitas, setSelectedFasilitas] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadRooms() {
      setIsLoading(true);
      setLoadError("");

      try {
        const data = await apiRequest("/ruangan");
        if (!active) return;

        const daftar = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        const mappedRooms = daftar.map(mapRuangan);
        setRoomList(mappedRooms);
        setKapasitasMax((current) =>
          Math.max(
            current,
            KAPASITAS_DEFAULT_MAX,
            ...mappedRooms.map((room) => room.kapasitasMax || 0),
          ),
        );
      } catch (error) {
        if (!active) return;
        setRoomList([]);
        setLoadError(error?.message || "Gagal memuat daftar ruangan.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadRooms();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  // min tidak pernah melebihi max
  const handleKapasitasMinChange = (value) => {
    setKapasitasMin(clamp(value, KAPASITAS_MIN, kapasitasMax));
  };

  const handleKapasitasMaxChange = (value) => {
    const sliderMax = Math.max(
      KAPASITAS_DEFAULT_MAX,
      ...roomList.map((room) => room.kapasitasMax || 0),
    );
    setKapasitasMax(clamp(value, kapasitasMin, sliderMax));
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
    setKapasitasMax(
      Math.max(
        KAPASITAS_DEFAULT_MAX,
        ...roomList.map((room) => room.kapasitasMax || 0),
      ),
    );
    setSelectedFasilitas([]);
  };

  const kategoriOptions = useMemo(() => {
    const byKey = new Map();

    roomList.forEach((room) => {
      if (!room.categoryName) return;
      byKey.set(room.categoryId || room.categoryName, room.categoryName);
    });

    const names = [...byKey.entries()]
      .sort((a, b) => {
        const aId = Number(a[0]);
        const bId = Number(b[0]);

        if (Number.isFinite(aId) && Number.isFinite(bId)) return aId - bId;
        return a[1].localeCompare(b[1]);
      })
      .map(([, name]) => name);

    return ["Semua", ...names];
  }, [roomList]);

  const fasilitasOptions = useMemo(() => {
    const byKey = new Map();

    roomList.forEach((room) => {
      room.fasilitasDetail.forEach((facility) => {
        const key = facility.id || facility.name;
        if (!byKey.has(key)) byKey.set(key, facility);
      });
    });

    return [...byKey.values()]
      .sort((a, b) => {
        const aId = Number(a.id);
        const bId = Number(b.id);

        if (Number.isFinite(aId) && Number.isFinite(bId)) return aId - bId;
        return a.name.localeCompare(b.name);
      })
      .map((facility) => facility.name);
  }, [roomList]);

  const kapasitasSliderMax = useMemo(
    () =>
      Math.max(
        KAPASITAS_DEFAULT_MAX,
        ...roomList.map((room) => room.kapasitasMax || 0),
      ),
    [roomList],
  );

  // Filter client-side
  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();

    return roomList.filter((room) => {
      const matchSearch =
        !query ||
        [
          room.nama,
          room.caption,
          room.categoryName,
          room.jenisName,
          room.deskripsi,
          room.deskripsiPanjang,
          ...room.fasilitas,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      const matchKategori =
        kategori === "Semua" || room.categoryName === kategori;
      const matchKapasitas =
        room.kapasitasMax >= kapasitasMin && room.kapasitasMin <= kapasitasMax;
      const matchFasilitas = selectedFasilitas.every((fasilitas) =>
        room.fasilitas.includes(fasilitas),
      );

      return matchSearch && matchKategori && matchKapasitas && matchFasilitas;
    });
  }, [
    roomList,
    search,
    kategori,
    kapasitasMin,
    kapasitasMax,
    selectedFasilitas,
  ]);

  const retryLoad = () => {
    setReloadKey((key) => key + 1);
  };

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
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[300px_minmax(0,1fr)]">
          {/* Sidebar filter */}
          <RoomFilter
            search={search}
            onSearchChange={setSearch}
            kategori={kategori}
            onKategoriChange={setKategori}
            kategoriOptions={kategoriOptions}
            kapasitasMin={kapasitasMin}
            kapasitasMax={kapasitasMax}
            kapasitasSliderMax={kapasitasSliderMax}
            onKapasitasMinChange={handleKapasitasMinChange}
            onKapasitasMaxChange={handleKapasitasMaxChange}
            selectedFasilitas={selectedFasilitas}
            onFasilitasToggle={handleFasilitasToggle}
            fasilitasOptions={fasilitasOptions}
            onReset={resetFilters}
          />

          {/* Grid kartu */}
          <div>
            {isLoading ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
                <Icon
                  icon="lucide:loader-2"
                  className="h-8 w-8 animate-spin text-[#5B3FD9]"
                />
                <p className="mt-4 text-lg font-semibold text-gray-900">
                  Memuat ruangan...
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Mohon tunggu sebentar.
                </p>
              </div>
            ) : loadError ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
                <Icon
                  icon="lucide:alert-circle"
                  className="h-8 w-8 text-red-500"
                />
                <p className="mt-4 text-lg font-semibold text-gray-900">
                  Gagal memuat ruangan
                </p>
                <p className="mt-1 text-sm text-gray-500">{loadError}</p>
                <button
                  type="button"
                  onClick={retryLoad}
                  className={`mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors hover:bg-gray-50 ${PRIMARY_BORDER} ${PRIMARY_TEXT}`}
                >
                  <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
                  Coba lagi
                </button>
              </div>
            ) : roomList.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
                <Icon
                  icon="lucide:door-closed"
                  className="h-8 w-8 text-gray-400"
                />
                <p className="mt-4 text-lg font-semibold text-gray-900">
                  Belum ada ruangan
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Saat ini belum ada ruangan yang dapat dipesan.
                </p>
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
                <img
                  src={ruanganKosongImage}
                  alt=""
                  className="h-auto w-40 max-w-full"
                />
                <p className="mt-4 text-sm font-medium text-black/60">
                  Ruangan tidak ditemukan
                </p>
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
