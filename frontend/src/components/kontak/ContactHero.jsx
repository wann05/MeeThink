import { Link } from 'react-router-dom';

// Hero halaman kontak: breadcrumb + judul + subheading + aksen ungu sederhana.
// MIGRASI: styling .contact-hero* lama (kontak.css) -> utility classes Tailwind.
// Latar putih/abu sangat muda, tidak ada gambar background. Fungsi dipertahankan.
export default function ContactHero() {
  return (
    <section
      className="border-b border-[#e5e5e5] bg-[#f8f8fc]"
      aria-labelledby="contact-hero-heading"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-[56px] lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-4" aria-label="Breadcrumb">
          <ol className="m-0 flex list-none items-center gap-2 p-0 text-sm text-[#777777]">
            <li>
              <Link to="/" className="text-[#777777] transition-colors duration-200 hover:text-[#5141c9]">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true" className="text-[#e5e5e5]">
              /
            </li>
            <li aria-current="page" className="font-medium text-[#222222]">
              Kontak
            </li>
          </ol>
        </nav>

        {/* Aksen ungu */}
        <span aria-hidden="true" className="mb-4 block h-1 w-11 rounded bg-[#5141c9]" />

        <h1
          id="contact-hero-heading"
          className="m-0 text-[clamp(28px,4vw,40px)] font-bold tracking-tight text-[#222222]"
        >
          Hubungi Kami
        </h1>
        <p className="mt-3 max-w-[60ch] text-[clamp(15px,1.4vw,17px)] leading-relaxed text-[#777777]">
          Punya pertanyaan atau membutuhkan bantuan? Tim MeeThink siap membantu kamu
          menemukan ruang yang nyaman untuk belajar, bekerja, dan berkolaborasi.
        </p>
      </div>
    </section>
  );
}
