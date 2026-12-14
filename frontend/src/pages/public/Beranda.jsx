import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon as IconifyIcon } from "@iconify/react";
import heroImage from "../../assets/img/tentang-hero.png";
import { apiRequest } from "../../context/api.js";
import { formatPrice } from "../../data/rooms.js";
import { urlGambarDrive } from "../../utils/urlGambar.js";

const ICON_NAMES = {
  image: "bx:image",
  check: "bx:check-circle",
  users: "mdi:account-group",
  calendar: "bx:calendar",
  comfort: "mdi:sofa",
  price: "mdi:currency-usd",
  clock: "bx:time",
  arrow: "bx:right-arrow-alt",
};

function Icon({ name, ...props }) {
  return <IconifyIcon icon={ICON_NAMES[name] ?? name} {...props} />;
}

const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const SECTION = "w-full py-16 sm:py-24";

// Foto diletakkan di public/images/. Kalau file belum ada,
// otomatis tampil kotak placeholder, halaman tidak error.
const IMG = {
  hero: heroImage,
  about: "/images/tentang-kami.jpg",
  individual: "/images/ruang-individual.jpg",
  cta: "/images/cta-tentang-kami.jpg",
};

const KEUNGGULAN = [
  {
    icon: "calendar",
    title: "Booking Mudah",
    text: "Pesan ruangan dalam beberapa langkah, kapan saja tanpa repot datang langsung.",
  },
  {
    icon: "comfort",
    title: "Ruang Nyaman",
    text: "Ruangan bersih dan tertata rapi, nyaman untuk fokus belajar, rapat, atau bekerja.",
  },
  {
    icon: "price",
    title: "Harga Terjangkau",
    text: "Pilihan harga yang ramah kantong untuk penggunaan harian maupun kelompok.",
  },
  {
    icon: "clock",
    title: "Fleksibel",
    text: "Tersedia untuk sesi singkat maupun lama, cocok untuk individu sampai tim.",
  },
];

function mapFeaturedRoom(item) {
  const photos = (Array.isArray(item?.photos) ? item.photos : [])
    .slice()
    .sort((a, b) => Number(a?.position ?? 0) - Number(b?.position ?? 0))
    .map((photo) => photo?.url)
    .filter(Boolean);

  return {
    id: String(item?.id ?? ""),
    nama: String(item?.name ?? "").trim(),
    caption: String(item?.caption ?? "").trim(),
    jenis: String(item?.jenis_name ?? "").trim(),
    kapasitas: Number(item?.capacity_max) || 0,
    harga: Number(item?.price_per_hour) || 0,
    imageUrl: photos[0] || IMG.individual,
  };
}

function Photo({ src, alt, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-primary/10 to-slate-100 text-primary/40 ${className}`}
      >
        <Icon name="image" className="h-10 w-10" />
      </div>
    );
  }
  return (
    <img
      src={urlGambarDrive(src)}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

function SectionTitle({ title, text }) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      {text && <p className="mt-4 text-slate-600">{text}</p>}
    </div>
  );
}

export default function TentangKami() {
  const { hash } = useLocation();
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  useEffect(() => {
    if (hash === "#visi-misi") {
      document
        .getElementById("visi-misi")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hash]);

  useEffect(() => {
    let active = true;

    async function loadRooms() {
      try {
        const data = await apiRequest("/ruangan");
        if (!active) return;

        const daftar = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : [];
        setFeaturedRooms(daftar.slice(0, 3).map(mapFeaturedRoom));
      } catch {
        if (active) setFeaturedRooms([]);
      } finally {
        if (active) setLoadingRooms(false);
      }
    }

    loadRooms();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen w-full bg-white text-left font-sans text-slate-700">
      <main className="w-full">
        {/* HERO */}
        <section className="relative w-full overflow-hidden">
          <Photo
            src={IMG.hero}
            alt=""
            className="absolute inset-0 h-full w-full"
          />

          <div
            className={`${CONTAINER} relative py-24 text-center sm:py-32 lg:py-40`}
          >
            <h1 className="mx-auto max-w-3xl text-4xl font-semibold leading-tight tracking-tighter text-black sm:text-5xl lg:text-6xl">
              Tempat yang <span className="text-light-purple">Tepat </span>untuk
              Menciptakan <span className="text-light-purple">Ide </span>baru
            </h1>
            <div className="flex justify-center">
              <p className="mt-6 max-w-xl text-center leading-relaxed font-medium text-black/60">
                Kami membantumu menemukan dan memesan ruang untuk belajar,
                berdiskusi, dan bekerja dengan nyaman di Surabaya.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/ruangan"
                className="rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
              >
                Reservasi
              </Link>
              <a
                href="#siapa-kami"
                className="rounded-full border backdrop-blur-md border-white/50 px-6 py-3 text-sm font-semibold text-light-purple transition-colors hover:bg-white/10"
              >
                Lihat Selengkapnya
              </a>
            </div>
          </div>
        </section>

        {/* SIAPA KAMI */}
        <section id="siapa-kami" className={`${SECTION} scroll-mt-20 bg-white`}>
          <div
            className={`${CONTAINER} grid items-center gap-12 lg:grid-cols-2`}
          >
            <Photo
              src={IMG.about}
              alt="Suasana ruang belajar dan kerja di MeeThink"
              className="aspect-4/3 w-full rounded-3xl shadow-lg"
            />
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Ruang untuk Belajar, Bekerja, dan Berkolaborasi
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600">
                MeeThink adalah platform pemesanan ruang yang menghadirkan ruang
                belajar, meeting, dan kerja yang nyaman di Surabaya. Kami ingin
                memudahkan pelajar, profesional, dan tim untuk menemukan ruang
                yang pas, kapan pun dibutuhkan.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Pemesanan ruang yang cepat dan jelas",
                  "Fasilitas yang mendukung fokus dan produktivitas",
                  "Cocok untuk individu maupun kelompok",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                      <Icon name="check" className="h-4 w-4" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* VISI & MISI */}
        <section
          id="visi-misi"
          className={`${SECTION} scroll-mt-20 bg-slate-50`}
        >
          <div className={CONTAINER}>
            <SectionTitle title="Visi & Misi" />
            <div className="grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
                  <Icon name="check" className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-slate-900">
                  Visi
                </h3>
                <p className="mt-3 leading-relaxed text-slate-600">
                  Menjadi ruang pilihan utama di Surabaya bagi siapa pun yang
                  ingin belajar, bekerja, dan berkolaborasi dalam lingkungan
                  yang nyaman.
                </p>
              </article>

              <article className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white">
                  <Icon name="users" className="h-6 w-6" />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-slate-900">
                  Misi
                </h3>
                <ul className="mt-3 space-y-3 text-slate-600">
                  {[
                    "Menyediakan ruang belajar, meeting, dan kerja yang nyaman.",
                    "Membuat proses pemesanan ruang mudah dan cepat.",
                    "Memberi pilihan yang terjangkau untuk individu dan tim.",
                  ].map((item) => (
                    <li key={item} className="flex gap-3">
                      <Icon
                        name="check"
                        className="mt-1 h-5 w-5 shrink-0 text-primary"
                      />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* KEUNGGULAN */}
        <section className={`${SECTION} bg-white`}>
          <div className={CONTAINER}>
            <SectionTitle
              title="Keunggulan Kami"
              text="Hal-hal yang membuat MeeThink nyaman dipakai untuk kebutuhan ruangmu."
            />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {KEUNGGULAN.map((item) => (
                <article
                  key={item.title}
                  className="rounded-3xl p-6 ring-1 ring-slate-200 transition-shadow hover:shadow-lg"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon name={item.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* JENIS RUANGAN */}
        <section className={`${SECTION} bg-slate-50`}>
          <div className={CONTAINER}>
            <SectionTitle
              title="Pilih Ruang Sesuai Kebutuhanmu"
              text="Mulai dari belajar mandiri, berdiskusi bersama, hingga rapat tim."
            />
            {loadingRooms ? (
              <p className="text-center text-sm text-slate-500">
                Memuat ruangan...
              </p>
            ) : featuredRooms.length === 0 ? (
              <p className="text-center text-sm text-slate-500">
                Belum ada ruangan yang tersedia.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredRooms.map((room) => (
                  <article
                    key={room.id}
                    className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-left transition-shadow hover:shadow-md"
                  >
                    {/* Gambar 16:9 — sama seperti RoomCard di halaman Ruangan */}
                    <div className="aspect-video w-full overflow-hidden rounded-t-xl bg-gray-100">
                      <Photo
                        src={room.imageUrl}
                        alt={`Ruang ${room.nama}`}
                        className="h-full w-full"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex flex-col gap-2">
                        {/* Nama + caption */}
                        <h3 className="text-lg font-semibold text-gray-900">
                          {room.nama}
                        </h3>
                        {(room.caption || room.jenis) && (
                          <p className="mt-1 text-sm text-gray-500">
                            {room.caption || room.jenis}
                          </p>
                        )}
                      </div>

                      {/* Grup bawah menempel di dasar card. Beda dengan
                          RoomCard Ruangan: tanpa baris ikon fasilitas. */}
                      <div className="mt-auto flex flex-col gap-2 pt-4">
                        {/* Kapasitas */}
                        {room.kapasitas > 0 && (
                          <p className="flex items-center gap-2 text-sm text-gray-600">
                            <IconifyIcon
                              icon="lucide:users"
                              className="h-4 w-4 text-[#5B3FD9]"
                            />
                            {room.kapasitas} orang
                          </p>
                        )}

                        {/* Bagian bawah: harga + tombol Lihat */}
                        <div className="mt-4 flex items-end justify-between gap-3 border-t border-gray-100 pt-4">
                          <div>
                            <p className="text-xs text-gray-500">Mulai dari</p>
                            <p className="text-base font-bold text-gray-900">
                              IDR {formatPrice(room.harga)}
                              <span className="ml-1 text-xs font-normal text-gray-500">
                                /jam
                              </span>
                            </p>
                          </div>
                          <Link
                            to={`/ruangan/${room.id}`}
                            className="inline-flex items-center justify-center rounded-xl bg-bright-purple px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4A32B8]"
                          >
                            Lihat
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            <div className="mt-8 text-center">
              <Link
                to="/ruangan"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-navy"
              >
                Lihat semua
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className={`${SECTION} bg-white`}>
          <div className={CONTAINER}>
            <div className="relative overflow-hidden rounded-3xl bg-navy">
              <Photo
                src={IMG.cta}
                alt=""
                className="absolute inset-0 h-full w-full"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/75 to-navy/60" />

              <div className="relative px-6 py-16 text-center sm:px-12 sm:py-20">
                <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Siap Menemukan Ruang yang Pas?
                </h2>
                <div className="mt-4 flex justify-center">
                <p className="max-w-xl text-center text-white/85">
                  Pesan ruang belajar, meeting, atau kerja sekarang dan rasakan
                  kenyamanannya bersama MeeThink.
                </p>
              </div>
              <div className="mt-8 flex justify-center">
                <Link
                  to="/ruangan"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                >
                  Reservasi Sekarang
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
