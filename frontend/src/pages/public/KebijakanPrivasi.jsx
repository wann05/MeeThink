import { Link } from "react-router-dom";

const CARD = "rounded-2xl border border-[#E5E5E5] bg-white";
const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2";

export default function KebijakanPrivasi() {
  return (
    <div className="w-full max-w-full overflow-x-hidden bg-white font-sans text-left text-[#111111]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        <header className="max-w-3xl">
          <h1 className="m-0 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Kebijakan Privasi
          </h1>
          <p className="mt-4 text-base leading-relaxed text-black/60">
            Kebijakan privasi ini menjelaskan cara kami mengumpulkan, menggunakan,
            dan melindungi informasi pribadi Anda saat menggunakan layanan MeeThink.
          </p>
        </header>

        <section aria-labelledby="privasi-1-heading" className="mt-10">
          <h2
            id="privasi-1-heading"
            className="m-0 text-xl font-bold text-[#111111] sm:text-2xl"
          >
            Pengumpulan Informasi
          </h2>
          <div className="mt-4 text-sm leading-relaxed text-black/60">
            <p>
              Kami mengumpulkan informasi yang Anda berikan secara eksplisit,
              seperti nama, email, dan nomor telepon saat registrasi atau membuat
              pemesanan. Informasi ini digunakan untuk memproses reservasi,
              mengirimkan konfirmasi, dan komunikasi terkait layanan kami.
            </p>
          </div>
        </section>

        <section aria-labelledby="privasi-2-heading" className="mt-10">
          <h2
            id="privasi-2-heading"
            className="m-0 text-xl font-bold text-[#111111] sm:text-2xl"
          >
            Penggunaan Informasi
          </h2>
          <div className="mt-4 text-sm leading-relaxed text-black/60">
            <p>
              Informasi pribadi kami digunakan untuk:
            </p>
            <ul className="list-disc pl-5 mt-2 text-sm leading-relaxed text-black/60">
              <li>
                Memproses pemesanan ruangan dan pembayaran.
              </li>
              <li>
                Mengirimkan notifikasi verifikasi email (OTP) dan konfirmasi
                reservasi.
              </li>
              <li>
                Menyediakan pembaruan terkait layanan MeeFood dan acara.
              </li>
              <li>
                Meningkatkan pengalaman pengguna melalui personalisasi yang
                optionally dipilih.
              </li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="privasi-3-heading" className="mt-10">
          <h2
            id="privasi-3-heading"
            className="m-0 text-xl font-bold text-[#111111] sm:text-2xl"
          >
            Kontak dan Delapan Hak
          </h2>
          <div className="mt-4 text-sm leading-relaxed text-black/60">
            <p>
              Anda memilikiHak untuk:
            </p>
            <ul className="list-disc pl-5 mt-2 text-sm leading-relaxed text-black/60">
              <li>
                Mengakses data pribadi yang kami simpan.
              </li>
              <li>
                Memperbaik data yang salah atau tidak lengkap.
              </li>
              <li>
                Menyaring pengolahan data untuk tujuan pemasaran.
              </li>
              <li>
                Menghapus data pribadi dengan permintaan.
              </li>
              <li>
                Menghentikan pengiriman komunikasi promosi.
              </li>
              <li>
                Mengalihkan konsentrasi ke lembaga pengawasan.
              </li>
              <li>
                Mengajukan gugatan jika merasa hak dilanggar.
              </li>
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="privasi-4-heading"
          className="mt-10 rounded-2xl border border-[#DDD6FE] bg-[#F4F5FF] p-6 sm:p-8"
        >
          <h2
            id="privasi-4-heading"
            className="m-0 text-lg font-bold text-[#111111] sm:text-xl"
          >
            Perubahan Kebijakan
          </h2>
          <p className="m-0 mt-3 text-sm leading-relaxed text-black/60 sm:text-base">
            Kami dapat memperbaharui kebijakan privasi ini dari waktu ke waktu.
            perubahan akan dipublikasikan di halaman ini dengan tanggal efek
            yang disebutkan. penggunaan terus-menerus layanan kami setelah
            perubahan dianggap sebagai persetujuan terhadap kebijakan baru.
          </p>
        </section>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/kontak"
            className={`inline-flex items-center justify-center rounded-full bg-[#5A45E0] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4A38C9] ${FOCUS_RING}`}
          >
            Hubungi Kami
          </Link>
          <Link
            to="/"
            className={`inline-flex items-center justify-center rounded-full border border-black/25 bg-white px-6 py-3 text-sm font-semibold text-[#111111] transition-colors hover:bg-black/[0.02] ${FOCUS_RING}`}
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
