import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import { apiRequest } from "../../../context/api.js";
import { formatPrice } from "../../../data/rooms.js";
import { urlGambarDrive, tanganiErrorGambar } from "../../../utils/urlGambar.js";

const FALLBACK_ROOM_IMAGE = "/images/individualroom.jpg";

function mapRoomDetail(item) {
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

  const aturanPenggunaan = (
    Array.isArray(item?.aturan_penggunaan) ? item.aturan_penggunaan : []
  )
    .map((aturan) =>
      String(typeof aturan === "string" ? aturan : aturan?.aturan ?? "").trim(),
    )
    .filter(Boolean);

  const capacityMax = Number(item?.capacity_max) || 0;
  const caption = String(item?.caption ?? "").trim();
  const description = String(item?.description ?? "").trim();
  const shortDescription = caption || description;
  const jenisName = String(item?.jenis_name ?? "").trim();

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

function labelKapasitas(room) {
  const max = Number(room?.kapasitasMax) || 0;
  const min = Number(room?.kapasitasMin) || max;

  if (!max) return "-";
  return min && min !== max ? `${min}-${max} orang` : `${max} orang`;
}

// Warna brand MeeThink
const ICON_COLOR = "text-[#3B2BA8]";
const BTN =
  "bg-[#5B3FD9] hover:bg-[#4A32B8] focus-visible:ring-[#5B3FD9]/40";

/* ---------- Halaman ---------- */

export default function DetailRuangan() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const roomFromState = location.state?.room ?? null;

  const [room, setRoom] = useState(roomFromState);
  const [loading, setLoading] = useState(!roomFromState);

  useEffect(() => {
    let active = true;

    async function loadRoom() {
      if (!roomFromState) setLoading(true);

      try {
        const data = await apiRequest(`/ruangan/${id}`);
        const item = Array.isArray(data) ? data[0] : data?.data ?? data;
        if (!active) return;
        if (item) setRoom(mapRoomDetail(item));
      } catch {
        if (!active) return;
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRoom();

    return () => {
      active = false;
    };
  }, [id, roomFromState]);

  if (!room && loading) {
    return (
      <div className="w-full bg-white px-5 py-20 text-center font-sans text-base text-[#666666]">
        Memuat detail ruangan...
      </div>
    );
  }

  if (!room) {
    return <Navigate to="/ruangan" replace />;
  }

  const photos = (
    room.photos?.length > 0
      ? room.photos
      : [room.imageUrl, room.imageUrl, room.imageUrl]
  ).filter(Boolean);
  const galleryPhotos =
    photos.length > 0 ? photos : ["/images/individualroom.jpg"];

  const facilitySource =
    Array.isArray(room.fasilitasDetail) && room.fasilitasDetail.length > 0
      ? room.fasilitasDetail.map((fasilitas) => ({
          label: fasilitas.name,
          icon: fasilitas.icon?.includes(":")
            ? fasilitas.icon
            : "lucide:check",
        }))
      : (room.fasilitas ?? []).map((fasilitas) => ({
          label: fasilitas,
          icon: "lucide:check",
        }));
  const facilities = facilitySource.filter(
    (facility, index, array) =>
      facility.label &&
      array.findIndex((item) => item.label === facility.label) === index,
  );

  const rules = (room.aturanPenggunaan ?? room.aturan_penggunaan ?? [])
    .map((rule) => String(typeof rule === "string" ? rule : rule?.aturan ?? "").trim())
    .filter(Boolean);

  const capacity = labelKapasitas(room);
  const price = `IDR ${formatPrice(room.harga)}`;
  const description = room.deskripsiPanjang || room.deskripsi || "";
  const subtitle = room.caption || description;
  const roomType = room.jenisName || room.jenis || room.kategori || "";

  return (
    <div className="w-full bg-white font-sans text-left text-black">
      <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-10 md:px-8 lg:pb-24 lg:pt-16 xl:px-0">
        {/* 1. Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-base text-black">
          <span>Ruangan</span>
          <span className="mx-1">/</span>
          <span>{room.nama}</span>
        </nav>

        {/* 2. Judul + deskripsi */}
        <h1 className="text-3xl font-bold leading-tight text-black md:text-4xl lg:mt-14 lg:text-[34px] xl:text-[40px]">
          {room.nama}
        </h1>
        <p className="text-base text-[#666666] lg:text-base">
          {subtitle}
        </p>

        {/* 3. Galeri: kiri 1 foto besar (kotak), kanan 2 foto bertumpuk */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[630fr_543fr]">
          <div className="h-72 overflow-hidden rounded-[20px] sm:h-96 lg:h-[440px] xl:h-[520px] min-[1920px]:h-[630px]">
            <img
              src={urlGambarDrive(galleryPhotos[0])}
              alt={`Ruangan ${room.nama} — foto utama`}
              onError={tanganiErrorGambar}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 lg:h-[440px] lg:grid-cols-1 lg:grid-rows-2 xl:h-[520px] min-[1920px]:h-[630px]">
            {galleryPhotos.slice(1, 3).map((photo, index) => (
              <div
                key={`${photo}-${index}`}
                className="h-40 overflow-hidden rounded-[20px] sm:h-56 lg:h-full"
              >
                <img
                  src={urlGambarDrive(photo)}
                  alt={`Ruangan ${room.nama} — foto ${index + 2}`}
                  onError={tanganiErrorGambar}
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
              <h2 className="text-xl font-bold text-black lg:text-xl">
                Info Umum
              </h2>
              <p className="mt-3 text-base text-[#666666] lg:text-base">
                Jenis ruangan : {roomType}
              </p>
              <p className="mt-4 text-base leading-snug text-[#666666] lg:text-base">
                Deskripsi : {description}
              </p>
            </section>

            {/* Fasilitas */}
            <section className="mt-10">
              <h2 className="text-xl font-bold text-black lg:text-xl">
                Fasilitas
              </h2>
              {facilities.length > 0 ? (
                <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-[60%_40%]">
                  {facilities.map((facility) => (
                    <li key={facility.label} className="flex items-center gap-4">
                      <span
                        className={`flex h-[37px] w-[37px] shrink-0 items-center justify-center rounded-lg border border-gray-300 ${ICON_COLOR}`}
                      >
                        <Icon
                          icon={facility.icon}
                          className="h-[18px] w-[18px]"
                        />
                      </span>
                      <span className="text-base text-black lg:text-sm">
                        {facility.label}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-base text-[#666666] lg:text-sm">
                  Belum ada fasilitas untuk ruangan ini.
                </p>
              )}
            </section>

            {/* Kapasitas + Harga per jam (tanpa kotak/border) */}
            <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-[53%_47%]">
              <section>
                <h2 className="text-xl font-bold text-black lg:text-xl">
                  Kapasitas
                </h2>
                <p className="mt-4 flex items-center gap-3 text-base font-medium text-black lg:text-sm">
                  <Icon icon="lucide:users" className={`h-7 w-7 ${ICON_COLOR}`} />
                  {capacity}
                </p>
              </section>
              <section>
                <h2 className="text-2xl font-bold text-black lg:text-xl">
                  Harga per jam
                </h2>
                <p className="mt-5 text-base font-semibold text-black lg:text-base">
                  {price}
                  <span className="ml-1.5 text-xs font-normal text-[#666666] lg:text-sm">
                    {room.priceUnit}
                  </span>
                </p>
              </section>
            </div>

            {/* Aturan penggunaan ruangan */}
            <section className="mt-14">
              <h2 className="text-2xl font-bold text-black lg:text-xl">
                Aturan penggunaan ruangan
              </h2>
              {rules.length > 0 ? (
                <ol className="mt-4 space-y-2.5">
                  {rules.map((rule, index) => (
                    <li key={`${rule}-${index}`} className="flex items-center gap-4">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F1F1F1] text-xs text-[#666666]">
                        {index + 1}
                      </span>
                      <span className="text-base leading-snug text-[#666666] lg:text-sm">
                        {rule}
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-4 text-base leading-snug text-[#666666] lg:text-sm">
                  Belum ada aturan penggunaan untuk jenis ruangan ini.
                </p>
              )}
            </section>
          </div>

          {/* ---------- KANAN: card sticky (tidak ikut scroll) ---------- */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[12px] border border-[#DCDCDC] bg-white px-7 pb-5 pt-4 max-lg:px-5">
              <h2 className="m-0 mt-1 text-[21px] font-bold leading-[1.18] tracking-[-0.24px] text-[#111111]">
                {room.nama}
              </h2>
              <div className="mt-3 border-t border-[#DCDCDC]" />

              {/* Kotak abu muda: ikon + kapasitas, lalu harga */}
              <div className="mt-4 flex flex-col justify-between rounded-[12px] bg-[#F5F5F5] px-5 pb-5 pt-4">
                <p className="flex items-center gap-2 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
                  <Icon icon="lucide:users" className="h-4 w-4 text-[#5B3FD9]" />
                  {capacity}
                </p>
                <p className="mt-4 text-[20px] font-bold leading-7 text-[#111111]">
                  {price}
                  <span className="ml-1 text-[12px] font-normal leading-5 text-[#555555]">
                    {room.priceUnit}
                  </span>
                </p>
              </div>

              {/* Tombol Lanjutkan — kanan bawah card */}
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => navigate(`/ruangan/${id}/pesan`, { state: { room } })}
                  className={`h-11 w-full cursor-pointer rounded-[10px] px-5 text-[15px] font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-[220px] ${BTN}`}
                >
                  Lanjutkan
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
