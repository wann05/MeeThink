import { Link } from "react-router-dom";

const CARD = "rounded-2xl border border-[#E5E5E5] bg-white";
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2";

const METODE = [
  {
    judul: "Virtual Account (VA) Bank",
    isi: "Pembayaran melalui nomor virtual account unik yang diterbitkan untuk setiap transaksi, misalnya dari BCA, BNI, BRI, atau Mandiri.",
    langkah: [
      "Pilih metode VA dari bank yang diinginkan pada halaman pembayaran.",
      "Salin nomor virtual account yang tampil pada instruksi pembayaran.",
      "Bayar melalui ATM, mobile banking, atau internet banking menuju nomor VA tersebut dengan nominal yang tepat.",
      "Simpan bukti pembayaran. Status transaksi akan berubah menjadi berhasil secara otomatis dan tiket menjadi aktif.",
    ],
  },
  {
    judul: "QRIS",
    isi: "Pembayaran dengan memindai kode QRIS menggunakan aplikasi perbankan atau e-wallet apa pun yang mendukung QRIS.",
    langkah: [
      "Pilih metode QRIS pada halaman pembayaran.",
      "Pindai kode QR yang ditampilkan dengan aplikasi pembayaran Anda.",
      "Periksa nominal pembayaran, lalu konfirmasi pembayaran pada aplikasi.",
      "Kembali ke halaman pembayaran dan tunggu hingga status berubah menjadi berhasil, atau gunakan tombol pemeriksaan status yang tersedia.",
    ],
  },
  {
    judul: "E-Wallet",
    isi: "Pembayaran melalui dompet elektronik seperti GoPay, ShopeePay, atau DANA, mengikuti instruksi pada aplikasi masing-masing.",
    langkah: [
      "Pilih metode e-wallet yang diinginkan pada halaman pembayaran.",
      "Ikuti instruksi dan selesaikan pembayaran pada aplikasi e-wallet (misalnya melalui notifikasi atau tautan aplikasi).",
      "Kembali ke halaman pembayaran dan periksa status transaksi hingga berhasil.",
    ],
  },
  {
    judul: "Tunai di Kasir (Khusus MeeFood)",
    isi: "Pembayaran tunai di kasir hanya berlaku untuk pesanan MeeFood. Reservasi ruangan selalu dibayar secara daring sebelum tiket aktif.",
    langkah: [
      "Buat pesanan MeeFood dengan metode pembayaran di kasir.",
      "Tunjukkan kode pesanan kepada kasir dan lakukan pembayaran tunai.",
      "Pesanan ditandai selesai setelah pembayaran dikonfirmasi oleh administrator.",
    ],
  },
];

const STATUS = [
  {
    label: "Menunggu Pembayaran",
    warna: "bg-amber-500",
    isi: "Transaksi sudah dibuat dan masih menunggu pembayaran sebelum batas waktu kedaluwarsa.",
  },
  {
    label: "Berhasil",
    warna: "bg-emerald-500",
    isi: "Pembayaran terverifikasi. Untuk reservasi, tiket menjadi aktif dan dapat digunakan untuk check-in.",
  },
  {
    label: "Kedaluwarsa",
    warna: "bg-neutral-400",
    isi: "Batas waktu pembayaran terlewat. Transaksi ditutup dan pembayaran perlu dibuat ulang.",
  },
  {
    label: "Dibatalkan",
    warna: "bg-red-500",
    isi: "Transaksi dibatalkan sebelum pembayaran selesai. Buat booking atau transaksi baru bila masih ingin melanjutkan.",
  },
];

export default function PanduanPembayaran() {
  return (
    <div className="w-full max-w-full overflow-x-hidden bg-white font-sans text-left text-[#111111]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <h1 className="m-0 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Panduan Pembayaran
          </h1>
          <p className="mt-4 text-base leading-relaxed text-black/60">
            Pembayaran reservasi dilakukan secara daring melalui Midtrans.
            Metode yang tampil pada halaman pembayaran adalah metode yang
            sedang aktif; berikut cara menggunakan masing-masing metode.
          </p>
        </header>

        <section aria-labelledby="metode-heading" className="mt-10">
          <h2
            id="metode-heading"
            className="m-0 text-xl font-bold text-[#111111] sm:text-2xl"
          >
            Metode Pembayaran
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
            {METODE.map((metode) => (
              <article key={metode.judul} className={`${CARD} p-6 sm:p-8`}>
                <h3 className="m-0 text-lg font-bold text-[#111111]">
                  {metode.judul}
                </h3>
                <p className="m-0 mt-2 text-sm leading-relaxed text-black/60 sm:text-base">
                  {metode.isi}
                </p>
                <ol className="m-0 mt-4 flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed text-black/70 sm:text-base">
                  {metode.langkah.map((langkah) => (
                    <li key={langkah}>{langkah}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="batas-waktu-heading"
          className="mt-6 rounded-2xl border border-[#DDD6FE] bg-[#F4F5FF] p-6 sm:p-8"
        >
          <h2
            id="batas-waktu-heading"
            className="m-0 text-lg font-bold text-[#111111] sm:text-xl"
          >
            Batas Waktu Pembayaran
          </h2>
          <ul className="m-0 mt-3 flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-black/70 sm:text-base">
            <li>
              Pembayaran reservasi ruangan harus diselesaikan dalam waktu
              ±15 menit sejak transaksi dibuat.
            </li>
            <li>
              Pembayaran QRIS untuk pesanan MeeFood berlaku ±10 menit.
            </li>
            <li>
              Status pembayaran diperbarui secara otomatis; Anda tidak perlu
              melakukan konfirmasi manual setelah membayar.
            </li>
            <li>
              Pastikan Anda berada di halaman pembayaran resmi MeeThink dan
              hanya membayar ke nomor VA atau kode QR yang ditampilkan di
              halaman tersebut — jangan transfer ke rekening pribadi siapa pun.
            </li>
          </ul>
        </section>

        <section aria-labelledby="status-heading" className="mt-10">
          <h2
            id="status-heading"
            className="m-0 text-xl font-bold text-[#111111] sm:text-2xl"
          >
            Arti Status Pembayaran
          </h2>
          <div className={`${CARD} mt-5 p-6 sm:p-8`}>
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
              {STATUS.map((status) => (
                <li key={status.label} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${status.warna}`}
                  />
                  <div className="min-w-0">
                    <p className="m-0 text-sm font-semibold text-[#111111] sm:text-base">
                      {status.label}
                    </p>
                    <p className="m-0 mt-0.5 text-sm leading-relaxed text-black/60 sm:text-base">
                      {status.isi}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <p className="m-0 mt-4 text-sm leading-relaxed text-black/60 sm:text-base">
            Mengalami kendala saat membayar? Kunjungi halaman{" "}
            <Link
              to="/kontak"
              className={`rounded font-semibold text-[#5A45E0] hover:underline ${FOCUS_RING}`}
            >
              Hubungi Kami
            </Link>{" "}
            dan sertakan kode transaksi Anda agar lebih mudah ditelusuri.
          </p>
        </section>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/cara-booking"
            className={`inline-flex items-center justify-center rounded-full bg-[#5A45E0] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A38C9] ${FOCUS_RING}`}
          >
            Cara Booking
          </Link>
          <Link
            to="/kontak"
            className={`inline-flex items-center justify-center rounded-full border border-black/25 bg-white px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-black/[0.02] ${FOCUS_RING}`}
          >
            Hubungi Kami
          </Link>
        </div>
      </div>
    </div>
  );
}
