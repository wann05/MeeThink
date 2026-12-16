import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";

const CARD = "rounded-2xl border border-[#E5E5E5] bg-white";
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2";

const DAFTAR_FAQ = [
  {
    pertanyaan: "Apakah saya harus punya akun untuk melihat ruangan?",
    jawaban:
      "Tidak. Katalog ruangan dan detail ruangan dapat dilihat tanpa login. Akun hanya wajib dibuat saat Anda ingin melakukan pemesanan atau pembayaran.",
  },
  {
    pertanyaan: "Bagaimana cara memesan ruangan?",
    jawaban:
      "Pilih ruangan pada halaman Ruangan, tentukan tanggal, jam, dan unit pada denah ruangan, periksa ringkasan pada halaman tinjauan, lalu selesaikan pembayaran. Panduan lengkapnya tersedia di halaman Cara Booking.",
    tautan: { label: "Baca Cara Booking", href: "/cara-booking" },
  },
  {
    pertanyaan: "Berapa lama batas waktu pembayaran?",
    jawaban:
      "Pembayaran reservasi ruangan harus diselesaikan dalam waktu ±15 menit sejak transaksi dibuat. Untuk pesanan MeeFood dengan QRIS, batasnya ±10 menit. Transaksi yang melewati batas waktu akan berstatus kedaluwarsa dan pembayaran perlu dibuat ulang.",
  },
  {
    pertanyaan: "Kapan tiket saya aktif?",
    jawaban:
      "Tiket menjadi aktif setelah pembayaran reservasi berhasil terverifikasi. Status terbaru selalu dapat dilihat pada halaman Tiket Saya.",
  },
  {
    pertanyaan: "Bagaimana proses check-in?",
    jawaban:
      "Saat tiba di lokasi, tunjukkan kode QR pada detail tiket kepada administrator. Administrator akan memindai QR tersebut atau melakukan check-in secara manual. Datanglah sesuai jadwal reservasi Anda.",
  },
  {
    pertanyaan: "Bisakah saya mengganti unit setelah booking dibuat?",
    jawaban:
      "Sesuai catatan reservasi MeeThink, unit atau meja yang sudah dipesan tidak dapat ditukar dengan meja lain. Jika terjadi kendala, silakan hubungi kami melalui halaman kontak.",
    tautan: { label: "Hubungi Kami", href: "/kontak" },
  },
  {
    pertanyaan: "Apakah pembayaran dapat dibatalkan atau dikembalikan?",
    jawaban:
      "Sesuai catatan reservasi, pemesanan yang sudah dikonfirmasi tidak dapat dibatalkan dan pembayaran yang sudah dilakukan tidak dapat dikembalikan. Transaksi yang masih berstatus menunggu pembayaran dapat dibatalkan dari halaman pembayaran sebelum kedaluwarsa.",
  },
  {
    pertanyaan: "Bagaimana cara memesan MeeFood?",
    jawaban:
      "Pemesanan MeeFood memerlukan tiket yang sudah dibayar dan masih berlaku. Pilih menu pada halaman MeeFood, tentukan item, lalu bayar melalui QRIS atau tunai di kasir. Status pesanan dapat dipantau pada halaman yang sama.",
  },
  {
    pertanyaan: "Bagaimana jika saya lupa kata sandi?",
    jawaban:
      "Gunakan halaman Lupa Kata Sandi: minta kode OTP yang dikirim ke email terdaftar, verifikasi kode tersebut, lalu tetapkan kata sandi baru.",
  },
  {
    pertanyaan: "Email OTP tidak kunjung sampai, bagaimana solusinya?",
    jawaban:
      "Periksa folder spam atau sampah pada email Anda, pastikan alamat email yang dimasukkan benar dan masih aktif, lalu tunggu 60 detik sebelum mengirim ulang karena sistem membatasi frekuensi pengiriman OTP. Jika tetap tidak sampai, hubungi kami melalui halaman kontak.",
    tautan: { label: "Hubungi Kami", href: "/kontak" },
  },
];

function ItemFaq({ pertanyaan, jawaban, tautan, terbuka, onToggle, id }) {
  return (
    <div className={CARD}>
      <h2 className="m-0">
        <button
          type="button"
          aria-expanded={terbuka}
          aria-controls={`${id}-jawaban`}
          id={`${id}-pertanyaan`}
          onClick={onToggle}
          className={`flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left sm:px-8 ${FOCUS_RING} rounded-2xl`}
        >
          <span className="text-base font-semibold text-[#111111] sm:text-lg">
            {pertanyaan}
          </span>
          <Icon
            icon="bx:chevron-down"
            className={`h-6 w-6 shrink-0 text-[#5A45E0] transition-transform duration-200 ${terbuka ? "rotate-180" : ""}`}
          />
        </button>
      </h2>
      {terbuka && (
        <div
          id={`${id}-jawaban`}
          role="region"
          aria-labelledby={`${id}-pertanyaan`}
          className="px-6 pb-6 sm:px-8 sm:pb-8"
          style={{ maxHeight: terbuka ? `${jawaban.length > 200 ? 400 : 200}px` : 0, overflow: "hidden" }}
        >
          <p className="m-0 text-sm leading-relaxed text-black/65 sm:text-base">
            {jawaban}
          </p>
          {tautan && (
            <Link
              to={tautan.href}
              className={`mt-3 inline-block rounded text-sm font-semibold text-[#5A45E0] hover:underline ${FOCUS_RING}`}
            >
              {tautan.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

export default function Faq() {
  const [indexTerbuka, setIndexTerbuka] = useState(0);

  return (
    <div className="w-full max-w-full overflow-x-hidden bg-white font-sans text-left text-[#111111]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <h1 className="m-0 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Pertanyaan yang Sering Diajukan (FAQ)
          </h1>
          <p className="mt-4 text-base leading-relaxed text-black/60">
            Jawaban atas pertanyaan yang paling sering diajukan mengenai
            reservasi ruangan, pembayaran, tiket, dan MeeFood di MeeThink.
          </p>
        </header>

        <div className="mt-10 flex flex-col gap-4">
          {DAFTAR_FAQ.map((item, index) => (
            <ItemFaq
              key={item.pertanyaan}
              id={`faq-${index}`}
              pertanyaan={item.pertanyaan}
              jawaban={item.jawaban}
              tautan={item.tautan}
              terbuka={indexTerbuka === index}
              onToggle={() =>
                setIndexTerbuka((current) =>
                  current === index ? null : index,
                )
              }
            />
          ))}
        </div>

        <section
          aria-labelledby="faq-lain-heading"
          className="mt-8 rounded-2xl border border-[#DDD6FE] bg-[#F4F5FF] p-6 sm:p-8"
        >
          <h2
            id="faq-lain-heading"
            className="m-0 text-lg font-bold text-[#111111] sm:text-xl"
          >
            Masih Ada Pertanyaan?
          </h2>
          <p className="m-0 mt-2 text-sm leading-relaxed text-black/65 sm:text-base">
            Tim kami siap membantu melalui halaman kontak pada jam
            operasional Senin–Jumat pukul 08.00–17.00 WIB.
          </p>
          <Link
            to="/kontak"
            className={`mt-4 inline-flex items-center justify-center rounded-full bg-[#5A45E0] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A38C9] ${FOCUS_RING}`}
          >
            Hubungi Kami
          </Link>
        </section>
      </div>
    </div>
  );
}
