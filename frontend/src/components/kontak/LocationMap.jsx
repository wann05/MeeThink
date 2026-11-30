// Section lokasi. Alamat lengkap MeeThink (Gedung TI, Surabaya).
// MIGRASI: styling .contact-map* lama (kontak.css) -> utility classes Tailwind.
// Peta Google Maps berdasarkan alamat. Fungsi dipertahankan.
const MAP_QUERY = 'Gedung TI, Jl. Ketintang Baru No.89-A, Ketintang, Kec. Gayungan, Surabaya, Jawa Timur 60231';
const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&z=12&output=embed`;

export default function LocationMap() {
  return (
    <section
      className="border-y border-[#e5e5e5] bg-[#f8f8fc]"
      aria-labelledby="map-heading"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-[56px] lg:px-8">
        <h2 id="map-heading" className="m-0 text-[clamp(22px,2.4vw,28px)] font-bold text-[#222222]">
          Lokasi Kami
        </h2>
        <p className="mb-[18px] mt-2 max-w-[70ch] text-sm leading-relaxed text-[#777777]">
          Gedung TI, Jl. Ketintang Baru No.89-A, Ketintang, Kec. Gayungan, Surabaya,
          Jawa Timur 60231. Lokasi simulasi project UAS PBP.
        </p>
        <div className="aspect-[16/7] min-h-[280px] overflow-hidden rounded-xl border border-[#e5e5e5] bg-white max-sm:aspect-auto max-sm:h-[320px]">
          <iframe
            className="block h-full w-full border-0"
            title="Peta lokasi MeeThink, Gedung TI, Surabaya"
            src={MAP_EMBED_URL}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
