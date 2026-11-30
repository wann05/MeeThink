import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MEETHINK_EMAIL, MEETHINK_WHATSAPP_DISPLAY, MEETHINK_WHATSAPP_NUMBER } from '../../config/contact';
import ContactForm from '../../components/kontak/ContactForm';
import {
  ClockIcon,
  ChevronDownIcon,
  MailIcon,
  MapPinIcon,
  WhatsAppIcon,
} from '../../components/icons';

// ============================================================================
// HALAMAN KONTAK MEETHINK â€” REVISI
// Pertahankan struktur & fungsi; penyesuaian desain + informasi + warna.
// Seluruh styling memakai Tailwind CSS (tidak ada CSS biasa / Bootstrap /
// inline style / gambar background / ilustrasi random; kontak.css TIDAK diimpor).
//
//   Primary (tombol/aksen/aktif) : #5A45E0
//   Footer                       : #2A1F75
//   Background                   : #FFFFFF / #F7F7F9
//   Main Text                    : #111111   Secondary Text : #888888
//   Border                       : #E5E5E5
//
// DATA RESMI (tidak mengarang):
// - WhatsApp resmi : dari src/config/contact.js (+62 813 6331 4897).
// - Email          : belum ada email resmi -> "Email segera tersedia" + badge
//                    "Coming Soon"; TIDAK ada email palsu; TIDAK ada `mailto`;
//                    tombol "Kirim Email" dinonaktifkan; mudah diperbarui.
// - Lokasi         : Jl. Ketintang Baru No.89-A, Ketintang, Kec. Gayungan,
//                    Surabaya, Jawa Timur 60231. Lihat Lokasi -> Google Maps.
// - Instagram      : MeeThink.official -> instagram.com/meethink.official
// - TikTok         : MeeThink.official -> tiktok.com/@meethink.official
// - Jam operasional: tidak ada data di project -> placeholder jelas.
// Navbar & Footer komponen bersama (PublicLayout); routing tidak diubah.
// ============================================================================

// ---- Warna baru (revisi) ----
// Warna Tombol + aksen + navigasi aktif + interaktif: #5A45E0 ; hover: #4A38C9.
// (Nama class Tailwind ditulis literal agar ter-scan; tidak di-interpolasi.)

// ---- Subject email (dipertahankan) ----
const EMAIL_SUBJECT = 'Pertanyaan Mengenai MeeThink';

// ---- Pesan WhatsApp otomatis (dipertahankan) ----
const WHATSAPP_PRESET_MESSAGE =
  'Halo MeeThink, saya ingin bertanya mengenai layanan MeeThink.';

// ---- Email (PROJECT UAS PBP): belum ada email resmi MeeThink ----
// TIDAK ada alamat email palsu; tidak ada `mailto`; tombol "Kirim Email" dinonaktifkan.
// alamat email palsu dihapus. Saat email resmi tersedia, isi `MEETHINK_EMAIL`
// (env VITE_MEETHINK_EMAIL / src/config/contact.js) atau `MEETHINK_EMAIL_RAW`
// dengan alamat VALID -> tampilkan + aktifkan `mailto`. (Semua mudah diperbarui.)
const MEETHINK_EMAIL_RAW = MEETHINK_EMAIL || ''; // kosong sekarang -> tidak ada email resmi
const EMAIL_SEGERA_TERSEDIA = 'Email segera tersedia'; // teks placeholder
const EMAIL_COMING_SOON = 'Coming Soon'; // badge kecil

// Validasi email sederhana (alamat yang diawali '@' TIDAK valid).
function isValidEmail(value) {
  const v = (value || '').trim();
  if (!v || v.startsWith('@')) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}
const EMAIL_IS_VALID = isValidEmail(MEETHINK_EMAIL_RAW);

// mailto HANYA jika email valid. (Saat ini tidak aktif / tidak ditampilkan.)
function buildMailto(email) {
  return `mailto:${email}?subject=${encodeURIComponent(EMAIL_SUBJECT)}`;
}
const MAILTO_URL = EMAIL_IS_VALID ? buildMailto(MEETHINK_EMAIL_RAW) : null;

// ---- Lokasi (PROJECT UAS PBP: lokasi simulasi demonstrasi) ----
const MEETHINK_BUILDING = 'Gedung TI'; // nama bangunan
const MEETHINK_ADDRESS =
  'Jl. Ketintang Baru No.89-A, Ketintang, Kec. Gayungan, Surabaya, Jawa Timur 60231';
const MEETHINK_LOCATION = `${MEETHINK_BUILDING}, ${MEETHINK_ADDRESS}`;
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  MEETHINK_LOCATION,
)}`;

// ---- Jam operasional: belum ditentukan -> teks netral (tidak mengarang jadwal) ----
const HOURS_TEXT = 'Informasi jam operasional akan segera diperbarui.';

// ---- Media sosial resmi (revisi) ----
const MEETHINK_INSTAGRAM_URL = 'https://www.instagram.com/meethink.official/';
const MEETHINK_INSTAGRAM_HANDLE = 'MeeThink.official';
const MEETHINK_TIKTOK_URL = 'https://www.tiktok.com/@meethink.official';
const MEETHINK_TIKTOK_HANDLE = 'MeeThink.official';

// ---- Link WhatsApp resmi dengan pesan otomatis ----
function buildWhatsApp() {
  return `https://wa.me/${MEETHINK_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    WHATSAPP_PRESET_MESSAGE,
  )}`;
}

// ----------------------------- Kelas utilitas ------------------------------
const FOCUS_RING =
  `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2`;

// Tombol WhatsApp & Email: hover timbul + membesar + shadow + warna, smooth ~300ms,
// icon ikut bergerak. Warna tombol #5A45E0.
const CTA_BASE = `group inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold
  transition-all duration-300 ease-in-out sm:w-auto
  hover:-translate-y-1 hover:scale-[1.03] hover:shadow-lg ${FOCUS_RING}`;

const CARD =
  'flex flex-col rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-[#D9D4F5] hover:shadow-lg';

// --------------------------------- Icons -----------------------------------
function InstagramIcon({ className = '', ...props }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </svg>
  );
}

function TikTokIcon({ className = '', ...props }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M16.6 2h-3.2v13.1a2.9 2.9 0 1 1-2.3-2.8V9a6.1 6.1 0 1 0 5.5 6.1V8.4a8.3 8.3 0 0 0 5 1.6V6.9a4.8 4.8 0 0 1-4.9-4.9h-.1Z" />
    </svg>
  );
}

// -------------------------------- FAQ data ---------------------------------
// 10 pertanyaan. Jawaban UMUM & NETRAL; tidak mengarang kebijakan.
const FAQS = [
  {
    id: 'parkir',
    q: 'Apakah MeeThink menyediakan tempat parkir?',
    a:
      'Informasi mengenai ketersediaan parkir belum dicantumkan di halaman ini. ' +
      'Silakan hubungi Customer Service MeeThink untuk memastikan sebelum berkunjung.',
  },
  {
    id: 'faq-booking',
    q: 'Bagaimana cara melakukan reservasi ruangan di MeeThink?',
    a:
      'Reservasi ruangan dapat dimulai melalui halaman Ruangan. Pilih ruangan yang ' +
      'tersedia lalu ikuti petunjuk yang ada. Untuk prosedur dan konfirmasi terbaru, ' +
      'hubungi Customer Service MeeThink melalui WhatsApp.',
  },
  {
    id: 'ketersediaan',
    q: 'Bagaimana cara mengetahui ketersediaan ruangan?',
    a:
      'Ketersediaan ruangan dapat dicek melalui halaman Ruangan. Jika informasinya ' +
      'belum tampil atau kamu ingin konfirmasi, hubungi Customer Service MeeThink.',
  },
  {
    id: 'faq-payment',
    q: 'Apa saja metode pembayaran yang tersedia?',
    a:
      'Metode pembayaran belum dicantumkan secara lengkap di halaman ini. Hubungi ' +
      'Customer Service MeeThink untuk mendapatkan informasi metode pembayaran terbaru.',
  },
  {
    id: 'pembatalan',
    q: 'Apakah reservasi dapat dibatalkan?',
    a:
      'Kebijakan pembatalan reservasi belum dicantumkan di halaman ini. Silakan ' +
      'hubungi Customer Service MeeThink untuk mengetahui ketentuan pembatalan yang berlaku.',
  },
  {
    id: 'kelompok',
    q: 'Apakah saya bisa melakukan reservasi untuk kelompok?',
    a:
      'Untuk reservasi kelompok, hubungi Customer Service MeeThink agar kebutuhan dan ' +
      'ketersediaan ruangan dapat dikonfirmasi terlebih dahulu.',
  },
  {
    id: 'fasilitas',
    q: 'Fasilitas apa saja yang tersedia di MeeThink?',
    a:
      'MeeThink menyediakan ruang yang nyaman untuk belajar, bekerja, berdiskusi, dan ' +
      'berkolaborasi. Daftar fasilitas terbaru dapat dicek melalui halaman Ruangan atau ' +
      'dikonfirmasi ke Customer Service MeeThink.',
  },
  {
    id: 'customer-service',
    q: 'Bagaimana cara menghubungi customer service MeeThink?',
    a:
      `Kamu bisa menghubungi Customer Service melalui WhatsApp ${MEETHINK_WHATSAPP_DISPLAY}` +
      '. Lihat bagian informasi kontak di halaman ini untuk tautan yang bisa langsung digunakan.',
  },
  {
    id: 'lokasi',
    q: 'Di mana lokasi MeeThink?',
    a:
      `MeeThink berlokasi di ${MEETHINK_LOCATION}. ` +
      'Gunakan tombol Lihat Lokasi pada kartu Lokasi di halaman ini untuk membuka Google Maps.',
  },
  {
    id: 'kendala',
    q: 'Bagaimana jika saya mengalami kendala saat melakukan reservasi?',
    a:
      'Hubungi Customer Service MeeThink melalui WhatsApp. Sertakan detail ruangan dan ' +
      'waktu yang kamu pilih agar tim dapat membantu memeriksa kendala tersebut.',
  },
];

// ------------------------------- FAQ Item ----------------------------------
function FaqItem({ item, open, onToggle, index }) {
  const panelId = `faq-panel-${item.id}`;
  const buttonId = `faq-button-${item.id}`;

  return (
    <article
      id={item.id}
      className={`scroll-mt-24 rounded-2xl border bg-white transition-all duration-300 ease-in-out ${
        open ? `border-[#5A45E0] shadow-sm` : 'border-[#E5E5E5] hover:border-[#D9D4F5]'
      }`}
    >
      <h3 className="m-0">
        <button
          type="button"
          id={buttonId}
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className={`flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left text-base font-semibold text-[#111111] transition-colors duration-200 sm:text-lg ${FOCUS_RING} ${
            open ? `text-[#5A45E0]` : `hover:text-[#5A45E0]`
          }`}
        >
          <span>
            <span className={`mr-2 text-[#5A45E0]`}>{index + 1}.</span>
            {item.q}
          </span>
          <ChevronDownIcon
            className={`h-5 w-5 shrink-0 text-[#5A45E0] transition-transform duration-300 ease-in-out ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!open}
        className={`grid transition-all duration-300 ease-in-out ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 pt-1 text-sm leading-relaxed text-[#888888] sm:text-base">
            {item.a}
          </p>
        </div>
      </div>
    </article>
  );
}

// ------------------------------- Komponen utama ----------------------------
export default function Kontak() {
  const [openFaq, setOpenFaq] = useState(null); // satu accordion terbuka

  const whatsappUrl = buildWhatsApp();

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-white text-left font-poppins tracking-normal text-[#111111]">
      {/* ============================== HERO ============================== */}
      {/* Latar putih/abu sangat muda; TIDAK ada gambar background / ilustrasi. */}
      <section
        className="border-b border-[#E5E5E5] bg-white"
        aria-labelledby="contact-hero-heading"
      >
        <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          {/* Breadcrumb Beranda / Kontak */}
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="m-0 flex list-none items-center justify-center gap-2 p-0 text-sm text-[#888888]">
              <li>
                <Link
                  to="/"
                  className={`rounded font-medium text-[#111111] transition-colors duration-200 hover:text-[#5A45E0] ${FOCUS_RING}`}
                >
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#888888]">
                /
              </li>
              <li aria-current="page" className="font-medium text-[#111111]">
                Kontak
              </li>
            </ol>
          </nav>

          {/* Judul hitam + aksen ungu */}
          <h1
            id="contact-hero-heading"
            className="m-0 text-4xl font-bold tracking-tight text-[#111111] sm:text-5xl lg:text-6xl"
          >
            Hubungi <span className={`text-[#5A45E0]`}>Kami</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#888888] sm:text-lg">
            Punya pertanyaan atau membutuhkan bantuan? Tim MeeThink siap membantu
            kamu menemukan ruang yang nyaman untuk belajar, bekerja, dan
            berkolaborasi.
          </p>

          {/* Aksen ungu kecil */}
          <span
            aria-hidden="true"
            className={`mx-auto mt-5 block h-1.5 w-12 rounded-full bg-[#5A45E0]`}
          />
        </div>
      </section>

      {/* ====================== INFORMASI KONTAK (4 card) ====================== */}
      <section
        className="bg-[#F7F7F9] py-12 sm:py-16 lg:py-20"
        aria-labelledby="contact-info-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2
              id="contact-info-heading"
              className="m-0 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl"
            >
              Kami Siap Membantu Kamu
            </h2>
            <p className="mt-3 text-base text-[#888888]">
              Hubungi tim MeeThink melalui berbagai pilihan kontak yang tersedia.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* --- 1. Customer Service / WhatsApp --- */}
            <article className={CARD} aria-labelledby="card-whatsapp-title">
              <div className="mb-4 flex items-center gap-3">
                <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5A45E0]/10 text-[#5A45E0]`}>
                  <WhatsAppIcon className="h-6 w-6" />
                </span>
                <h3 id="card-whatsapp-title" className="m-0 text-lg font-bold text-[#111111]">
                  Customer Service
                </h3>
              </div>
              <p className="mb-3 text-sm leading-relaxed text-[#888888]">
                Hubungi kami melalui WhatsApp untuk mendapatkan bantuan secara langsung.
              </p>
              <p className="mb-5 text-sm font-semibold text-[#111111]">
                {MEETHINK_WHATSAPP_DISPLAY}
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${CTA_BASE} mt-auto bg-[#5A45E0] text-white hover:bg-[#4A38C9]`}
              >
                <WhatsAppIcon className="h-4 w-4 transition-transform duration-300 ease-in-out group-hover:-translate-y-0.5 group-hover:scale-110" />
                Chat via WhatsApp
              </a>
            </article>

            {/* --- 2. Official Email --- */}
            <article className={CARD} aria-labelledby="card-email-title">
              <div className="mb-4 flex items-center gap-3">
                <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5A45E0]/10 text-[#5A45E0]`}>
                  <MailIcon className="h-6 w-6" />
                </span>
                <h3 id="card-email-title" className="m-0 text-lg font-bold text-[#111111]">
                  Official Email
                </h3>
              </div>
              <p className="mb-3 text-sm leading-relaxed text-[#888888]">
                Kirim pertanyaan atau kebutuhan informasi melalui email resmi kami.
              </p>
              {EMAIL_IS_VALID ? (
                <p className="mb-4 break-words text-sm font-semibold text-[#111111]">
                  {MEETHINK_EMAIL_RAW}
                </p>
              ) : (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {/* Email belum ada -> teks netral + badge Coming Soon (tidak ada email palsu) */}
                  <p className="m-0 text-sm font-semibold text-[#111111]">
                    {EMAIL_SEGERA_TERSEDIA}
                  </p>
                  <span className="inline-flex items-center rounded-full border border-[#5A45E0]/30 bg-[#5A45E0]/10 px-2 py-0.5 text-xs font-semibold text-[#5A45E0]">
                    {EMAIL_COMING_SOON}
                  </span>
                </div>
              )}
              {MAILTO_URL ? (
                <a
                  href={MAILTO_URL}
                  className={`${CTA_BASE} mt-auto bg-[#5A45E0] text-white hover:bg-[#4A38C9]`}
                >
                  <MailIcon className="h-4 w-4 transition-transform duration-300 ease-in-out group-hover:-translate-y-0.5 group-hover:scale-110" />
                  Kirim Email
                </a>
              ) : (
                // mailto TIDAK diaktifkan sebelum alamat email valid dipastikan.
                <button
                  type="button"
                  disabled
                  title="Email resmi belum tersedia; tombol dinonaktifkan sementara"
                  className="mt-auto inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#5A45E0] px-5 py-3 text-sm font-semibold text-white opacity-70 sm:w-auto"
                >
                  <MailIcon className="h-4 w-4" />
                  Kirim Email
                </button>
              )}
            </article>

            {/* --- 3. Lokasi MeeThink --- */}
            <article className={CARD} aria-labelledby="card-location-title">
              <div className="mb-4 flex items-center gap-3">
                <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5A45E0]/10 text-[#5A45E0]`}>
                  <MapPinIcon className="h-6 w-6" />
                </span>
                <h3 id="card-location-title" className="m-0 text-lg font-bold text-[#111111]">
                  Lokasi MeeThink
                </h3>
              </div>
              <p className="mb-3 text-sm leading-relaxed text-[#888888]">
                Kunjungi lokasi kami dan temukan tempat yang nyaman untuk produktif.
              </p>
              <address className="mb-5 not-italic">
                <span className="mb-1 block text-sm font-semibold text-[#111111]">
                  {MEETHINK_BUILDING}
                </span>
                <span className="block break-words text-sm leading-relaxed text-[#888888]">
                  {MEETHINK_ADDRESS}
                </span>
              </address>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${CTA_BASE} mt-auto border border-[#E5E5E5] bg-white text-[#111111] hover:bg-[#F7F7F9] hover:text-[#5A45E0]`}
              >
                <MapPinIcon className="h-4 w-4 transition-transform duration-300 ease-in-out group-hover:-translate-y-0.5 group-hover:scale-110" />
                Lihat Lokasi
              </a>
            </article>

            {/* --- 4. Jam Operasional --- */}
            <article className={CARD} aria-labelledby="card-hours-title">
              <div className="mb-4 flex items-center gap-3">
                <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5A45E0]/10 text-[#5A45E0]`}>
                  <ClockIcon className="h-6 w-6" />
                </span>
                <h3 id="card-hours-title" className="m-0 text-lg font-bold text-[#111111]">
                  Jam Operasional
                </h3>
              </div>
              <p className="mb-3 text-sm leading-relaxed text-[#888888]">
                Ketahui waktu operasional MeeThink sebelum berkunjung.
              </p>
              <div className="mb-5">
                <p className="text-sm font-medium text-[#888888]">{HOURS_TEXT}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ============================= MEDIA SOSIAL ============================= */}
      <section className="bg-white py-12 sm:py-16" aria-labelledby="social-heading">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2
            id="social-heading"
            className="m-0 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl"
          >
            Temukan Kami di Media Sosial
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-[#888888]">
            Ikuti media sosial MeeThink untuk mendapatkan informasi terbaru mengenai
            layanan, fasilitas, dan aktivitas kami.
          </p>

          <ul className="mt-8 flex list-none flex-wrap items-center justify-center gap-6 p-0">
            {/* Instagram */}
            <li>
              <a
                href={MEETHINK_INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center gap-3 rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:scale-[1.03] hover:border-[#5A45E0] hover:shadow-md ${FOCUS_RING}`}
              >
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#5A45E0]/10 text-[#5A45E0] transition-colors duration-300 group-hover:bg-[#5A45E0] group-hover:text-white`}>
                  <InstagramIcon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-[#111111]">{MEETHINK_INSTAGRAM_HANDLE}</span>
              </a>
            </li>

            {/* TikTok */}
            <li>
              <a
                href={MEETHINK_TIKTOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`group flex items-center gap-3 rounded-xl border border-[#E5E5E5] bg-white px-4 py-3 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:scale-[1.03] hover:border-[#5A45E0] hover:shadow-md ${FOCUS_RING}`}
              >
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#5A45E0]/10 text-[#5A45E0] transition-colors duration-300 group-hover:bg-[#5A45E0] group-hover:text-white`}>
                  <TikTokIcon className="h-5 w-5" />
                </span>
                <span className="text-sm font-semibold text-[#111111]">{MEETHINK_TIKTOK_HANDLE}</span>
              </a>
            </li>
          </ul>

          {/* Transparansi project UAS PBP: data simulasi, tidak mengklaim akun aktif/terverifikasi. */}
          <p className="mt-4 text-xs text-[#888888]">
            Project UAS PBP (prototype MeeThink). Akun media sosial bersifat
            simulasi/demo; tidak mengklaim akun sudah aktif atau terverifikasi.
          </p>
        </div>
      </section>

      {/* ===================== FORMULIR KONTAK (migrasi Tailwind) ===================== */}
      <section className="bg-white py-12 sm:py-16 lg:py-20" aria-labelledby="contact-form-heading">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 id="contact-form-heading" className="sr-only">Kirim Pesan kepada Kami</h2>
          <ContactForm />
        </div>
      </section>

      {/* ================================= FAQ ================================= */}
      <section
        id="faq"
        className="scroll-mt-24 bg-[#F7F7F9] py-12 sm:py-16 lg:py-20"
        aria-labelledby="faq-heading"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2
              id="faq-heading"
              className="m-0 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl"
            >
              Frequently Asked Questions
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#888888]">
              Temukan jawaban dari pertanyaan yang sering diajukan mengenai layanan dan
              fasilitas MeeThink.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((item, index) => (
              <FaqItem
                key={item.id}
                item={item}
                index={index}
                open={openFaq === item.id}
                onToggle={() => setOpenFaq((cur) => (cur === item.id ? null : item.id))}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
