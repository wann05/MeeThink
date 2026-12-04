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

function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "IDR 0";
  return `IDR ${formatPrice(amount)}`;
}

function Stepper() {
  const lastIndex = STEP_LABELS.length - 1;

  return (
    <div className="mx-auto flex w-full max-w-2xl items-start justify-center">
      {STEP_LABELS.map((label, index) => {
        const active = index === 1;

        return (
          <div
            key={label}
            className={`flex items-start ${index < lastIndex ? "flex-1" : ""}`}
          >
            <div className="flex w-20 shrink-0 flex-col items-center gap-2 sm:w-28">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold sm:h-10 sm:w-10 ${
                  active
                    ? "border-[#5B3FD9] bg-[#5B3FD9] text-white"
                    : "border-gray-300 bg-white text-gray-400"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`text-center text-[11px] leading-tight sm:text-xs ${
                  active ? "font-medium text-gray-900" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>

            {index < lastIndex && (
              <div className="mt-[18px] h-px min-w-4 flex-1 bg-gray-300 sm:mt-5" />
            )}
          </div>
        );
      })}
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm text-gray-700">
      <span className="text-gray-500">{label}</span>
      <span className="text-right font-medium text-gray-900">{value}</span>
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
          : 5000;

  const biayaLainnya =
    typeof state.biayaLainnya === "number" ? state.biayaLainnya : 0;
  const diskon = typeof state.diskon === "number" ? state.diskon : 0;
  const totalBayar =
    typeof state.totalBayar === "number"
      ? state.totalBayar
      : Math.max(0, subtotal + biayaLainnya - (subtotal * diskon) / 100);

  const hasBookingData = Boolean(
    date ||
      startTime ||
      endTime ||
      selectedSeat ||
      services.length > 0 ||
      state.total != null ||
      state.subtotal != null,
  );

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
        <nav aria-label="Breadcrumb" className="text-xs text-gray-600 sm:text-sm">
          <Link
            to="/ruangan"
            className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
          >
            Ruangan
          </Link>
          <span className="mx-1 text-gray-400">/</span>
          {id ? (
            <Link
              to={`/ruangan/${id}`}
              className="text-gray-600 transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
            >
              {roomName}
            </Link>
          ) : (
            <span className="text-gray-600">{roomName}</span>
          )}
          <span className="mx-1 text-gray-400">/</span>
          <span className="font-medium text-gray-900">Booking</span>
        </nav>

        <div className="mt-6">
          <Stepper />
        </div>

        <section className="mt-8 pb-20 sm:pb-24 lg:pb-28">
          <h2 className="text-2xl font-bold text-gray-900">Detail Pesanan</h2>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-stretch">
            <div className="min-h-[480px] rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
              {hasBookingData ? (
                <div className="space-y-5">
                  <div>
                    <p className="text-sm text-gray-500">Ruangan</p>
                    <p className="mt-1 text-lg font-semibold text-gray-900">{roomName}</p>
                  </div>

                  <div className="h-px bg-gray-200" />

                  <div className="space-y-4">
                    <SummaryRow label="Tanggal" value={formatDateDisplay(date)} />
                    <SummaryRow
                      label="Waktu"
                      value={startTime && endTime ? `${startTime} - ${endTime}` : "-"}
                    />
                    <SummaryRow
                      label="Kursi / Meja"
                      value={selectedSeat ? String(selectedSeat) : "-"}
                    />
                    {services.length > 0 && (
                      <SummaryRow label="Layanan Tambahan" value={services.join(", ")} />
                    )}
                    {room?.priceUnit && (
                      <SummaryRow
                        label="Harga"
                        value={`${formatCurrency(room.harga)} ${room.priceUnit}`}
                      />
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
              <h3 className="text-2xl font-bold text-gray-900">Rincian Harga</h3>
              <div className="mt-4 border-t border-gray-200" />

              <div className="mt-5 rounded-xl bg-gray-50 p-5 sm:p-6">
                <div className="space-y-4 text-sm sm:text-base">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-700">Subtotal</span>
                    <span className="text-gray-900">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-700">Biaya Lainnya</span>
                    <span className="text-gray-900">{formatCurrency(biayaLainnya)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-gray-700">Diskon</span>
                    <span className="text-gray-900">{diskon}%</span>
                  </div>
                </div>

                <div className="my-5 border-t border-dashed border-gray-300" />

                <div className="flex items-end justify-between gap-4">
                  <span className="text-base text-gray-700">Total bayar</span>
                  <span className="text-2xl font-bold text-gray-900 sm:text-[2rem] sm:leading-none">
                    {formatCurrency(totalBayar)}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={handlePilihMetodeBayar}
                  className="inline-flex items-center justify-center rounded-lg bg-[#5B3FD9] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#4A32B8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2"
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
