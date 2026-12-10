import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { findByRoomId, formatPrice } from "../../../data/rooms.js";

const STEP_LABELS = ["Detail Pesanan", "Tinjauan", "Pilih Metode Bayar"];

function formatDateDisplay(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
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

function Stepper() {
  const lastIndex = STEP_LABELS.length - 1;

  return (
    <ol className="mx-auto flex w-full max-w-[400px] items-start pb-9">
      {STEP_LABELS.map((label, index) => {
        const active = index === 1;
        const isLast = index === lastIndex;

        return (
          <li
            key={label}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center sm:h-[41px] sm:w-[41px]">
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
                className={`absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap text-xs sm:text-base ${
                  active ? "font-medium text-black" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <div className="mx-2 mt-[18px] h-px flex-1 bg-gray-300 sm:mx-4 sm:mt-5" />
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
  const state = location.state ?? {};

  const room = state.room ?? findByRoomId(id);
  const roomName = room?.nama || "Individual Desk";

  if (!room && !id) {
    return <Navigate to="/ruangan" replace />;
  }

  const date = state.date ?? null;
  const startTime = state.startTime ?? "";
  const endTime = state.endTime ?? "";
  const selectedSeat = state.selectedSeat ?? state.seat ?? null;
  const services = Array.isArray(state.services) ? state.services : [];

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
  const diskon = typeof state.diskon === "number" ? state.diskon : 0;
  const totalBayar =
    typeof state.totalBayar === "number"
      ? state.totalBayar
      : Math.max(0, subtotal + biayaLainnya - (subtotal * diskon) / 100);

    const handlePilihMetodeBayar = () => {
    navigate(`/ruangan/${id}/metode-pembayaran`, {
      state: {
        ...state,
        room: room ?? state.room,
        subtotal,
        biayaLainnya,
        diskon,
        totalBayar,
      },
    });
  };

  return (
    <div className="w-full bg-white text-left">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
       <nav aria-label="Breadcrumb" className="text-sm text-black sm:text-base lg:text-lg">
          <Link
            to="/ruangan"
            className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
          >
            Ruangan
          </Link>
          <span className="mx-1.5 text-black">/</span>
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
          <span className="mx-1.5 text-black">/</span>
          <span className="text-black">Booking</span>
        </nav>
        <div className="mt-8">
          <Stepper />
        </div>

        <section className="mt-8 pb-20 sm:pb-24 lg:pb-28">
          <h2 className="text-lg font-bold text-black">Detail Pesanan</h2>
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-stretch">
            <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 className="text-base font-bold text-black">Ringkasan Reservasi</h3>
              <div className="mt-4 space-y-3">
                <SummaryRow label="Jenis ruangan" value={roomName} />
                <SummaryRow
                  label={room?.kategori === "Individu" ? "Nomor meja" : "Kode ruangan"}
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

              <h3 className="mt-8 text-base font-bold text-black">Layanan Tambahan</h3>
              <div className="mt-4 space-y-3">
                <SummaryRow
                  label="Makanan"
                  value={services.includes("makanan") ? "Ya" : "-"}
                />
                <SummaryRow
                  label="Minuman"
                  value={services.includes("minuman") ? "Ya" : "-"}
                />
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
              <h3 className="text-xl font-bold text-black">Rincian Harga</h3>
              <div className="mt-3 border-t border-gray-300" />

              <div className="mt-4 rounded-xl bg-[#F7F7F7] px-5 py-4">
                <div className="flex flex-col gap-1.5 text-base text-black">
                  <div className="flex items-center justify-between gap-4">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>Biaya Lainnya</span>
                    <span>{formatCurrency(biayaLainnya)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>Diskon</span>
                    <span>{diskon}%</span>
                  </div>
                </div>

                <div className="my-5 border-t border-dashed border-gray-400" />

                <div className="flex items-center justify-between gap-4">
                  <span className="text-base text-black">Total bayar</span>
                  <span className="text-xl font-semibold text-black">
                    {formatCurrency(totalBayar)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handlePilihMetodeBayar}
                  className="inline-flex items-center justify-center rounded-xl bg-[#5B3FD9] px-5 py-2.5 text-base font-medium text-white transition-colors hover:bg-[#4A32B8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2"
                >
                  Pilih Metode Bayar
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
