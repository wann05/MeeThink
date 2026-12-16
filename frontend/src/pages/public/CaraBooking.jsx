import { Link } from "react-router-dom";

const CARD = "rounded-2xl border border-[#E5E5E5] bg-white";
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2";

const LANGKAH = [
  {
    judul: "Buat akun atau masuk",
    isi: "Registrasi membutuhkan verifikasi email melalui kode OTP 6 digit yang berlaku 5 menit, atau Anda dapat masuk dengan akun Google. Katalog ruangan dapat dilihat tanpa login, tetapi pemesanan wajib memiliki akun.",
    tautan: { label: "Buat akun", href: "/register" },
  },
  {
    judul: "Pilih ruangan",
    isi: "Buka halaman Ruangan, lalu bandingkan kapasitas, harga per jam, fasilitas, dan foto setiap ruangan. Pilih ruangan yang sesuai dengan kebutuhan kegiatan Anda.",
    tautan: { label: "Lihat ruangan", href: "/ruangan" },
  },
  {
    judul: "Tentukan jadwal dan unit",
    isi: "Pada halaman pemesanan, tentukan tanggal, jam mulai, dan jam selesai. Pilih unit atau nomor meja pada denah ruangan — unit yang sudah terisi pada jadwal tersebut tidak dapat dipilih. Baca juga catatan reservasi yang ditampilkan di halaman ini.",
  },
  {
    judul: "Periksa tinjauan pesanan",
    isi: "Periksa kembali ruangan, jadwal, unit, durasi, dan total biaya. Total biaya dihitung dari harga per jam dikalikan durasi pemesanan.",
  },
  {
    judul: "Selesaikan pembayaran",
    isi: "Pilih metode pembayaran yang tersedia (virtual account bank, QRIS, atau e-wallet) dan selesaikan pembayaran sebelum batas waktu kedaluwarsa transaksi berakhir. Booking baru berstatus aktif setelah pembayaran berhasil terverifikasi.",
    tautan: { label: "Baca panduan pembayaran", href: "/panduan-pembayaran" },
  },
  {
    judul: "Tiket terbit",
    isi: "Setelah pembayaran berhasil, tiket aktif dapat dilihat pada halaman Tiket Saya. Tiket berisi detail reservasi dan kode QR untuk proses check-in.",
    tautan: { label: "Lihat tiket saya", href: "/user/tiket-saya" },
  },
  {
    judul: "Check-in di lokasi",
    isi: "Datanglah sesuai jadwal reservasi, lalu tunjukkan kode QR pada tiket kepada administrator. Administrator akan memindai QR atau melakukan check-in manual. Setelah check-in, Anda juga dapat memesan MeeFood dari tiket yang aktif.",
  },
];

export default function CaraBooking() {
  return (
    <div className="w-full max-w-full overflow-x-hidden bg-white font-sans text-left text-[#111111]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <h1 className="m-0 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Cara Booking
          </h1>
          <p className="mt-4 text-base leading-relaxed text-black/60">
            Reservasi ruangan di MeeThink dilakukan melalui tujuh langkah
            berikut, dari pembuatan akun sampai check-in di lokasi.
          </p>
        </header>

        <ol className="m-0 mt-10 flex list-none flex-col gap-4 p-0">
          {LANGKAH.map((langkah, index) => (
            <li
              key={langkah.judul}
              className={`${CARD} flex gap-4 p-6 sm:gap-5 sm:p-8`}
            >
              <span
                aria-hidden="true"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#5A45E0] text-base font-bold text-white"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <h2 className="m-0 text-lg font-bold text-[#111111] sm:text-xl">
                  {langkah.judul}
                </h2>
                <p className="m-0 mt-2 text-sm leading-relaxed text-black/60 sm:text-base">
                  {langkah.isi}
                </p>
                {langkah.tautan && (
                  <Link
                    to={langkah.tautan.href}
                    className={`mt-3 inline-block rounded text-sm font-semibold text-[#5A45E0] hover:underline ${FOCUS_RING}`}
                  >
                    {langkah.tautan.label}
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>

        <section
          aria-labelledby="catatan-booking-heading"
          className="mt-6 rounded-2xl border border-[#DDD6FE] bg-[#F4F5FF] p-6 sm:p-8"
        >
          <h2
            id="catatan-booking-heading"
            className="m-0 text-lg font-bold text-[#111111] sm:text-xl"
          >
            Hal yang Perlu Diperhatikan
          </h2>
          <ul className="m-0 mt-3 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-black/70 sm:text-base">
            <li>
              Booking yang belum dibayar masih berstatus menunggu pembayaran
              dan belum dapat digunakan sebagai tiket.
            </li>
            <li>
              Unit atau meja yang sudah dipesan tidak dapat ditukar dengan
              unit lain.
            </li>
            <li>
              Gunakan ruangan sesuai jadwal reservasi. Kegiatan di luar
              jadwal dapat mengganggu pengguna lain.
            </li>
            <li>
              Jangan membagikan kode QR tiket kepada orang lain. Satu tiket
              digunakan oleh satu pemesan.
            </li>
          </ul>
        </section>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/ruangan"
            className={`inline-flex items-center justify-center rounded-full bg-[#5A45E0] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A38C9] ${FOCUS_RING}`}
          >
            Lihat Ruangan
          </Link>
          <Link
            to="/panduan-pembayaran"
            className={`inline-flex items-center justify-center rounded-full border border-black/25 bg-white px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-black/[0.02] ${FOCUS_RING}`}
          >
            Panduan Pembayaran
          </Link>
        </div>
      </div>
    </div>
  );
}
