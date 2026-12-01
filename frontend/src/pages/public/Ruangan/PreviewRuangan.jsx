// ============================================================
// Detail Ruangan — Individual Desk
// Dirender di dalam PublicLayout yang SUDAH merender
// <Header /> dan <Footer />, jadi tidak perlu di-import.
// Semua data ada di bagian atas supaya mudah diganti nanti.
// ============================================================


const ROOM = {
  name: "Individual Desk",
  type: "Individual Desk",
  description:
    "Desain meja individu yang lebih memberikan privasi untuk meningkatkan fokus dan konsentrasi saat bekerja sendiri.",
  capacity: "1 orang",
  price: "IDR 5,000",
  priceUnit: "/jam/meja",
  ctaLabel: "Lanjutkan",
};

// Placeholder gambar — ganti dengan import / URL gambar dari Figma kamu.
// contoh: import foto1 from "../assets/individual-desk-1.jpg";


const PHOTOS = [
  { src: "/images/individual-desk-1.jpg", alt: "Ruangan Individual Desk — foto utama" },
  { src: "/images/individual-desk-2.jpg", alt: "Ruangan Individual Desk — foto kedua" },
  { src: "/images/individual-desk-3.jpg", alt: "Ruangan Individual Desk — foto ketiga" },
];

const FACILITIES = [
  { label: "Free WiFi", icon: "wifi" },
  { label: "Free Air Mineral", icon: "cup" },
  { label: "AC", icon: "snowflake" },
  { label: "Free Printer", icon: "printer" },
];

const RULES = [
  "Ruangan hanya digunakan untuk aktivitas individu.",
  "Pengguna wajib menjaga ketenangan dan tidak mengganggu pengguna lain.",
  "Dilarang berbicara melalui telepon dengan suara keras.",
  "Pengguna wajib menjaga kebersihan meja dan area kerja.",
  "Dilarang memindahkan partisi atau fasilitas meja tanpa izin.",
  "Pengguna wajib meninggalkan meja sesuai batas waktu reservasi.",
];

// Warna brand MeeThink
const ICON_COLOR = "text-[#3B2BA8]";
const BTN =
  "bg-[#5B43DE] hover:bg-[#4A33C8] focus-visible:ring-[#5B43DE]/50";

/* ---------- Ikon SVG inline ---------- */

// Ikon dua orang (kapasitas)
function PeopleIcon({ className = "h-6 w-6" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
      <circle cx="17.2" cy="7" r="2.3" />
      <path d="M16.2 12.2c2.9 0 4.8 1.7 4.8 4.3" />
    </svg>
  );
}

function FacilityIcon({ name, className = "h-[18px] w-[18px]" }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": true,
  };

  switch (name) {
    case "wifi":
      return (
        <svg {...common}>
          <path d="M2.5 9a14 14 0 0 1 19 0" />
          <path d="M5.5 12.5a10 10 0 0 1 13 0" />
          <path d="M8.7 16a5.5 5.5 0 0 1 6.6 0" />
          <circle cx="12" cy="19.3" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "cup":
      return (
        <svg {...common}>
          <path d="M6.5 7h11l-1.2 12.3a1.5 1.5 0 0 1-1.5 1.2H9.2a1.5 1.5 0 0 1-1.5-1.2L6.5 7z" />
          <path d="M5.5 7h13" />
          <path d="M9 7l.6-3h4.8l.6 3" />
          <path d="M8 12h8" />
        </svg>
      );
    case "snowflake":
      return (
        <svg {...common}>
          <path d="M12 2.5v19" />
          <path d="m4 7.2 16 9.6" />
          <path d="m20 7.2-16 9.6" />
          <path d="m9.5 4 2.5 2 2.5-2" />
          <path d="m9.5 20 2.5-2 2.5 2" />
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

/* ---------- Halaman ---------- */

export default function PreviewRuangan() {
  return (
    <div className="w-full bg-white text-left text-black">
      <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-10 md:px-8 lg:pb-24 lg:pt-16 xl:px-0">
        {/* 1. Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-base text-black">
          <span>Ruangan</span>
          <span className="mx-1">/</span>
          <span>{ROOM.name}</span>
        </nav>

        {/* 2. Judul + deskripsi */}
        <h1 className="mt-10 text-3xl font-bold leading-tight text-black md:text-4xl lg:mt-14 lg:text-[40px]">
          {ROOM.name}
        </h1>
        <p className="mt-2 text-base text-[#666666] lg:text-lg">
          {ROOM.description}
        </p>

        {/* 3. Galeri: kiri 1 foto besar (kotak), kanan 2 foto bertumpuk */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[630fr_543fr]">
          <div className="h-72 overflow-hidden rounded-[20px] sm:h-96 lg:h-[630px]">
            <img
              src={PHOTOS[0].src}
              alt={PHOTOS[0].alt}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 lg:h-[630px] lg:grid-cols-1 lg:grid-rows-2">
            {PHOTOS.slice(1).map((photo) => (
              <div
                key={photo.src}
                className="h-40 overflow-hidden rounded-[20px] sm:h-56 lg:h-full"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 4. Konten bawah: kiri (info) + kanan (card sticky) — lebar kolom sama dengan galeri */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-20 lg:grid-cols-[630fr_543fr] lg:gap-6">
          {/* ---------- KIRI ---------- */}
          <div>
            {/* Info Umum */}
            <section>
              <h2 className="text-2xl font-bold text-black lg:text-[28px]">
                Info Umum
              </h2>
              <p className="mt-3 text-base text-[#666666] lg:text-lg">
                Jenis ruangan : {ROOM.type}
              </p>
              <p className="mt-4 text-base leading-snug text-[#666666] lg:text-lg">
                Deskripsi : {ROOM.description}
              </p>
            </section>

            {/* Fasilitas */}
            <section className="mt-10">
              <h2 className="text-2xl font-bold text-black lg:text-[28px]">
                Fasilitas
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-[60%_40%]">
                {FACILITIES.map((facility) => (
                  <li key={facility.label} className="flex items-center gap-4">
                    <span
                      className={`flex h-[37px] w-[37px] shrink-0 items-center justify-center rounded-lg border border-gray-300 ${ICON_COLOR}`}
                    >
                      <FacilityIcon name={facility.icon} />
                    </span>
                    <span className="text-base text-black lg:text-lg">
                      {facility.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Kapasitas + Harga per jam (tanpa kotak/border) */}
            <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-[53%_47%]">
              <section>
                <h2 className="text-2xl font-bold text-black lg:text-[28px]">
                  Kapasitas
                </h2>
                <p className="mt-4 flex items-center gap-3 text-base font-medium text-black lg:text-lg">
                  <PeopleIcon className={`h-7 w-7 ${ICON_COLOR}`} />
                  {ROOM.capacity}
                </p>
              </section>
              <section>
                <h2 className="text-2xl font-bold text-black lg:text-[28px]">
                  Harga per jam
                </h2>
                <p className="mt-5 text-base font-semibold text-black lg:text-lg">
                  {ROOM.price}
                  <span className="ml-1.5 text-xs font-normal text-[#666666] lg:text-sm">
                    {ROOM.priceUnit}
                  </span>
                </p>
              </section>
            </div>

            {/* Aturan penggunaan ruangan */}
            <section className="mt-14">
              <h2 className="text-2xl font-bold text-black lg:text-[28px]">
                Aturan penggunaan ruangan
              </h2>
              <ol className="mt-4 space-y-2.5">
                {RULES.map((rule, index) => (
                  <li key={rule} className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F1F1F1] text-xs text-[#666666]">
                      {index + 1}
                    </span>
                    <span className="text-base leading-snug text-[#666666] lg:text-lg">
                      {rule}
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {/* ---------- KANAN: card sticky (tidak ikut scroll) ---------- */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="rounded-2xl border border-gray-300 bg-white p-6 lg:p-8">
              <h2 className="text-2xl font-semibold text-black lg:text-[28px]">
                {ROOM.name}
              </h2>
              <div className="my-4 border-t border-gray-300" />

              {/* Kotak abu muda: ikon + kapasitas, lalu harga */}
              <div className="rounded-xl bg-[#F8F8F8] p-5 lg:px-6 lg:py-6">
                <p className="flex items-center gap-3 text-base font-medium text-black lg:text-lg">
                  <PeopleIcon className={`h-7 w-7 ${ICON_COLOR}`} />
                  {ROOM.capacity}
                </p>
                <p className="mt-4 text-3xl text-black lg:text-4xl">
                  {ROOM.price}
                  <span className="ml-2 text-sm text-[#666666] lg:text-base">
                    {ROOM.priceUnit}
                  </span>
                </p>
              </div>

              {/* Tombol Lanjutkan — kanan bawah card */}
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  className={`h-[51px] min-w-[165px] rounded-xl px-8 text-base font-medium text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 lg:text-lg ${BTN}`}
                >
                  {ROOM.ctaLabel}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}