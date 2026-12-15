import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../../../context/api.js";
import { useAuth } from "../../../context/authContext.js";
import { formatPrice } from "../../../data/rooms.js";

const STEP_LABELS = ["Detail Pesanan", "Tinjauan", "Pilih Metode Bayar"];

const FALLBACK_ROOM_IMAGE = "/images/individualroom.jpg";

function mapRoomTinjauan(item) {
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

function isIndividualDeskRoom(room) {
  const jenis = String(room?.jenisName || room?.jenis || room?.kategori || "")
    .trim()
    .toLowerCase();
  return (
    jenis.includes("individual") ||
    jenis.includes("individu") ||
    String(room?.jenisId ?? "") === "1"
  );
}

const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

function formatDateLong(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  return `${day} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
}

function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "IDR 0";
  return `IDR ${formatPrice(amount)}`;
}

function toDateInputValue(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function Stepper() {
  const lastIndex = STEP_LABELS.length - 1;

  return (
    <ol className="mx-auto flex w-full max-w-[400px] items-start pb-10 sm:pb-9">
      {STEP_LABELS.map((label, index) => {
        const active = index === 1;
        const isLast = index === lastIndex;

        return (
          <li
            key={label}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center sm:h-[41px] sm:w-[41px]">
              <span
                className={`flex h-full w-full items-center justify-center rounded-full border text-sm font-bold sm:text-base ${
                  active
                    ? "border-[#5B3FD9] bg-[#5B3FD9] text-white"
                    : "border-gray-300 bg-white text-gray-400"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`absolute left-1/2 top-full mt-2 w-16 -translate-x-1/2 text-center text-[10px] leading-[1.25] sm:mt-2.5 sm:w-auto sm:whitespace-nowrap sm:text-base sm:leading-normal ${
                  active ? "font-medium text-black" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <div className="mx-1.5 mt-4 h-px flex-1 bg-gray-300 sm:mx-4 sm:mt-5" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm text-black">
      <span>{label}</span>
      <span className="text-right">{value}</span>
    </div>
  );
}
export default function TinjauanPesanan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading, authFetch } = useAuth();
  const state = location.state ?? {};
  const roomFromState = state.room ?? null;

  const [room, setRoom] = useState(roomFromState);
  const [loadingRoom, setLoadingRoom] = useState(!roomFromState);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const bookingCreatingRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function loadRoom() {
      if (!roomFromState) setLoadingRoom(true);

      try {
        const data = await apiRequest(`/ruangan/${id}`);
        const item = Array.isArray(data) ? data[0] : data?.data ?? data;
        if (!active) return;
        if (item) setRoom(mapRoomTinjauan(item));
      } catch {
        if (!active) return;
      } finally {
        if (active) setLoadingRoom(false);
      }
    }

    loadRoom();

    return () => {
      active = false;
    };
  }, [id, roomFromState]);

  const date = state.date ?? null;
  const startTime = state.startTime ?? "";
  const endTime = state.endTime ?? "";
  const selectedSeat = state.selectedSeat ?? state.seat ?? null;
  const hasReservationState = Boolean(
    state.date && state.startTime && state.endTime && selectedSeat,
  );

  if (!room && loadingRoom) {
    return (
      <div className="w-full bg-white px-5 py-20 text-center font-sans text-base text-[#666666]">
        Memuat tinjauan pesanan...
      </div>
    );
  }

  if (!room) {
    return <Navigate to="/ruangan" replace />;
  }

  if (!hasReservationState) {
    return <Navigate to={`/ruangan/${id}/pesan`} replace />;
  }

  const roomName = room?.nama || "-";
  const roomType =
    room?.jenisName || room?.jenis || room?.kategori || "-";
  const selectionLabel = isIndividualDeskRoom(room)
    ? "Nomor meja"
    : "Kode ruangan";

  const duration =
    typeof state.duration === "number"
      ? state.duration
      : startTime && endTime
        ? Math.max(
            0,
            Number.parseInt(endTime.slice(0, 2), 10) -
              Number.parseInt(startTime.slice(0, 2), 10),
          )
        : 0;

  const subtotal =
    typeof state.total === "number"
      ? state.total
      : typeof state.subtotal === "number"
        ? state.subtotal
        : room?.harga && duration > 0
          ? room.harga * duration
          : 0;

  const biayaLainnya =
    typeof state.biayaLainnya === "number" ? state.biayaLainnya : 0;
  const totalBayar = Math.max(0, subtotal + biayaLainnya);

  const handlePilihMetodeBayar = async () => {
    if (bookingCreatingRef.current || isCreatingBooking || authLoading) return;

    if (!user) {
      navigate("/login", {
        state: {
          from: {
            pathname: location.pathname,
            state,
          },
        },
      });
      return;
    }

    bookingCreatingRef.current = true;
    setIsCreatingBooking(true);
    setBookingError("");

    try {
      const response = await authFetch("/reservasi", {
        method: "POST",
        body: {
          ruanganId: room.id,
          date: toDateInputValue(date),
          startTime,
          endTime,
          unitCode: selectedSeat,
        },
      });
      const booking = response?.data ?? response;

      navigate(`/ruangan/${id}/metode-pembayaran?bookingId=${booking.id}`, {
        state: {
          ...state,
          room,
          bookingId: booking.id,
          date,
          startTime,
          endTime,
          selectedSeat,
          duration,
          total: subtotal,
          subtotal,
          biayaLainnya,
          totalBayar,
        },
      });
    } catch (err) {
      bookingCreatingRef.current = false;
      setIsCreatingBooking(false);
      setBookingError(err?.message || "Gagal menyimpan booking.");
    }
  };

  return (
    <div className="w-full bg-white font-sans text-left text-black">
      <div className="mx-auto max-w-[1200px] px-5 pb-20 pt-10 md:px-8 lg:pb-24 lg:pt-16 xl:px-0">
               <nav aria-label="Breadcrumb" className="text-base text-black">
          <Link
            to="/ruangan"
            className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
          >
            Ruangan
          </Link>
          <span className="mx-1 text-black">/</span>
          {id ? (
            <Link
              to={`/ruangan/${id}`}
              className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
            >
              {roomName}
            </Link>
          ) : (
            <span>{roomName}</span>
          )}
          <span className="mx-1 text-black">/</span>
          <span className="text-black">Booking</span>
        </nav>
        <div className="mt-6">
          <Stepper />
        </div>

        <h2 className="mb-3 mt-8 text-[21px] font-bold text-black">
          Detail Pesanan
        </h2>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[59fr_41fr] lg:items-stretch lg:gap-6">
            <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 className="text-base font-bold text-black">Ringkasan Reservasi</h3>
              <div className="mt-4 space-y-3">
                <SummaryRow label="Jenis ruangan" value={roomType} />
                <SummaryRow
                  label={selectionLabel}
                  value={selectedSeat ? String(selectedSeat) : "-"}
                />
                <SummaryRow label="Tanggal" value={formatDateLong(date)} />
                <SummaryRow
                  label="Waktu"
                  value={
                    startTime && endTime
                      ? `${startTime.replace(":", ".")} - ${endTime.replace(":", ".")}`
                      : "-"
                  }
                />
                <SummaryRow
                  label="Durasi"
                  value={duration > 0 ? `${duration} jam` : "-"}
                />
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 className="text-[21px] font-bold leading-[1.18] tracking-[-0.24px] text-[#111111]">Rincian Harga</h3>
              <div className="mt-3 border-t border-gray-300" />

              <div className="mt-4 rounded-xl bg-[#F7F7F7] px-5 py-4">
                <div className="flex flex-col gap-1.5 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
                  <div className="flex items-center justify-between gap-4">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>Biaya Lainnya</span>
                    <span>{formatCurrency(biayaLainnya)}</span>
                  </div>
                </div>

                <div className="my-5 border-t border-dashed border-gray-400" />

                <div className="flex items-center justify-between gap-4">
                  <span className="text-[14px] leading-7 text-[#111111] sm:text-[15px]">Total bayar</span>
                  <span className="text-[20px] font-bold leading-7 text-[#111111]">
                    {formatCurrency(totalBayar)}
                  </span>
                </div>
              </div>

              {bookingError && (
                <p className="mt-4 text-right text-[13px] font-medium text-red-600">
                  {bookingError}
                </p>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handlePilihMetodeBayar}
                  disabled={isCreatingBooking || authLoading}
                  className="inline-flex items-center justify-center rounded-xl bg-[#5B3FD9] px-5 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#4A32B8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreatingBooking ? "Menyimpan..." : "Pilih Metode Bayar"}
                </button>
              </div>
            </div>
          </div>
      </div>
    </div>
  );
}
