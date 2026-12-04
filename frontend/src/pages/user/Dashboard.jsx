import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";

const CURRENT_USER = {
  name: "Wandy Saputra",
};

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const pad = (value) => String(value).padStart(2, "0");

const loadedAt = new Date();

function dateAt(dayOffset, hour, minute) {
  const date = new Date(loadedAt);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function dateKey(date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(
    date.getDate(),
  )}`;
}

function makeCode(prefix, date, seq) {
  return `${prefix}-${dateKey(date)}-${String(seq).padStart(3, "0")}`;
}

function formatTanggal(date) {
  return `${pad(date.getDate())} ${NAMA_BULAN[date.getMonth()]} ${date.getFullYear()}`;
}

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

function getGreeting(hour) {
  if (hour < 11) return "Selamat Pagi";
  if (hour < 15) return "Selamat Siang";
  if (hour < 19) return "Selamat Sore";
  return "Selamat Malam";
}

function orderTotal(items) {
  return items.reduce(
    (total, item) => total + Number(item.harga) * Number(item.jumlah),
    0,
  );
}

const BOOKINGS = [
  {
    ruangan: "Meeting Room A",
    kursi: "A01",
    tanggalBooking: dateAt(-1, 9, 30),
    tanggalPenggunaan: dateAt(0, 10, 0),
    mulai: "10.00",
    selesai: "12.00",
    durasi: "2 Jam",
    status: "Aktif",
    total: 200000,
    metode: "QRIS",
  },
  {
    ruangan: "Individual Desk A12",
    kursi: "A12",
    tanggalBooking: dateAt(-1, 14, 10),
    tanggalPenggunaan: dateAt(1, 13, 0),
    mulai: "13.00",
    selesai: "15.00",
    durasi: "2 Jam",
    status: "Aktif",
    total: 20000,
    metode: "QRIS",
  },
  {
    ruangan: "Discussion Room",
    kursi: "B05",
    tanggalBooking: dateAt(0, 8, 45),
    tanggalPenggunaan: dateAt(2, 9, 0),
    mulai: "09.00",
    selesai: "12.00",
    durasi: "3 Jam",
    status: "Aktif",
    total: 180000,
    metode: "Cash",
  },
  {
    ruangan: "Study Room B",
    kursi: "A02",
    tanggalBooking: dateAt(-5, 11, 0),
    tanggalPenggunaan: dateAt(-4, 15, 0),
    mulai: "15.00",
    selesai: "18.00",
    durasi: "3 Jam",
    status: "Selesai",
    total: 105000,
    metode: "QRIS",
  },
  {
    ruangan: "Private Room C",
    kursi: "B02",
    tanggalBooking: dateAt(-12, 16, 20),
    tanggalPenggunaan: dateAt(-11, 8, 0),
    mulai: "08.00",
    selesai: "10.00",
    durasi: "2 Jam",
    status: "Selesai",
    total: 160000,
    metode: "QRIS",
  },
  {
    ruangan: "Conference Room A",
    kursi: "C01",
    tanggalBooking: dateAt(-20, 10, 15),
    tanggalPenggunaan: dateAt(-19, 9, 0),
    mulai: "09.00",
    selesai: "13.00",
    durasi: "4 Jam",
    status: "Dibatalkan",
    total: 800000,
    metode: "Cash",
  },
].map((booking, index) => ({
  ...booking,
  id: makeCode("MT", booking.tanggalBooking, index + 1),
}));

const ORDERS = [
  {
    createdAt: dateAt(0, 18, 12),
    meja: "Meja 12",
    status: "Selesai",
    metode: "QRIS",
    items: [
      { nama: "Nasi Goreng", jumlah: 2, harga: 25000 },
      { nama: "Es Teh", jumlah: 2, harga: 8000 },
    ],
  },
  {
    createdAt: dateAt(0, 14, 45),
    meja: "Meeting Room A",
    status: "Menunggu Pembayaran",
    metode: "QRIS",
    items: [
      { nama: "Ayam Geprek", jumlah: 2, harga: 28000 },
      { nama: "Es Teh", jumlah: 3, harga: 8000 },
    ],
  },
  {
    createdAt: dateAt(-1, 13, 20),
    meja: "Meja 05",
    status: "Selesai",
    metode: "Bayar di Kasir",
    items: [
      { nama: "Ayam Geprek", jumlah: 1, harga: 28000 },
      { nama: "Air Mineral", jumlah: 2, harga: 6000 },
      { nama: "Jus Jeruk", jumlah: 1, harga: 15000 },
      { nama: "Roti Bakar", jumlah: 1, harga: 15000 },
      { nama: "Pisang Goreng", jumlah: 2, harga: 16000 },
    ],
  },
  {
    createdAt: dateAt(-2, 10, 15),
    meja: "Meja 07",
    status: "Selesai",
    metode: "QRIS",
    items: [
      { nama: "Nasi Goreng", jumlah: 1, harga: 25000 },
      { nama: "Kentang Goreng", jumlah: 1, harga: 18000 },
      { nama: "Kopi Susu", jumlah: 1, harga: 18000 },
    ],
  },
  {
    createdAt: dateAt(-6, 15, 50),
    meja: "Meja 11",
    status: "Selesai",
    metode: "QRIS",
    items: [
      { nama: "Roti Bakar", jumlah: 2, harga: 15000 },
      { nama: "Jus Jeruk", jumlah: 2, harga: 15000 },
    ],
  },
  {
    createdAt: dateAt(-9, 11, 20),
    meja: "Study Room C",
    status: "Menunggu Pembayaran",
    metode: "QRIS",
    items: [
      { nama: "Mie Goreng", jumlah: 3, harga: 24000 },
      { nama: "Air Mineral", jumlah: 3, harga: 6000 },
    ],
  },
].map((order, index) => ({
  ...order,
  id: makeCode("MF", order.createdAt, index + 1),
  total: orderTotal(order.items),
}));

const TRANSACTIONS = (() => {
  const source = [
    ...BOOKINGS.map((booking) => ({
      jenis: "Booking Ruangan",
      tanggal: booking.tanggalBooking,
      total: booking.total,
      status: booking.status === "Dibatalkan" ? "Gagal" : "Berhasil",
      metode: booking.metode,
    })),
    ...ORDERS.map((order) => ({
      jenis: "Mee Food",
      tanggal: order.createdAt,
      total: order.total,
      status:
        order.status === "Menunggu Pembayaran"
          ? "Menunggu Pembayaran"
          : "Berhasil",
      metode: order.metode === "Bayar di Kasir" ? "Cash" : order.metode,
    })),
  ];

  const counters = {};

  return source
    .slice()
    .sort((a, b) => b.tanggal.getTime() - a.tanggal.getTime())
    .map((transaction) => {
      const key = dateKey(transaction.tanggal);
      counters[key] = (counters[key] ?? 0) + 1;

      return {
        ...transaction,
        id: `TRX-${key}-${String(counters[key]).padStart(3, "0")}`,
      };
    });
})();

const ACTIVE_BOOKINGS = BOOKINGS.filter(
  (booking) => booking.status === "Aktif",
).sort((a, b) => a.tanggalPenggunaan.getTime() - b.tanggalPenggunaan.getTime());

const RECENT_TRANSACTIONS = TRANSACTIONS.slice(0, 5);

const SUMMARY = [
  {
    label: "Total Booking",
    value: BOOKINGS.length,
    icon: "bx:calendar",
  },
  {
    label: "Booking Aktif",
    value: ACTIVE_BOOKINGS.length,
    icon: "bx:bookmark-alt",
  },
  {
    label: "Menunggu Pembayaran",
    value: TRANSACTIONS.filter(
      (transaction) => transaction.status === "Menunggu Pembayaran",
    ).length,
    icon: "bx:time",
  },
];

const BADGE_STYLES = {
  Berhasil: "bg-emerald-50 text-emerald-700",
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Gagal: "bg-red-50 text-red-600",
};

const JENIS_BADGE_STYLES = {
  "Booking Ruangan": "bg-primary/10 text-primary",
  "Mee Food": "bg-navy/10 text-navy",
};

const thClass =
  "whitespace-nowrap px-5 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-6";
const tdClass =
  "whitespace-nowrap px-5 py-3.5 text-left text-[14px] font-medium text-black sm:px-6";

function SummaryCard({ label, value, icon }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium leading-[1.4] text-black/50">
          {label}
        </p>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-thin-purple text-primary">
          <Icon icon={icon} aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
      <p className="m-0 mt-4 text-[26px] font-bold leading-none tracking-tight text-black">
        {value}
      </p>
    </article>
  );
}

function SectionHeader({ title, to }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
      <h3 className="m-0 text-[16px] font-semibold leading-[1.3] text-black">
        {title}
      </h3>
      {to && (
        <Link
          to={to}
          className="shrink-0 text-[13px] font-semibold text-primary hover:underline"
        >
          Lihat Semua
        </Link>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

function JenisBadge({ jenis }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        JENIS_BADGE_STYLES[jenis] ?? "bg-black/5 text-black/60"
      }`}
    >
      {jenis}
    </span>
  );
}

function EmptyState({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-thin-purple">
        <Icon icon={icon} aria-hidden="true" className="h-5 w-5 text-primary" />
      </div>
      <p className="mt-4 text-sm font-semibold text-black">{title}</p>
      {description && (
        <p className="mt-1 text-sm font-medium text-black/50">{description}</p>
      )}
    </div>
  );
}

function QrModal({ booking, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`QR Code ${booking.ruangan}`}
        className="max-h-[calc(100vh-2rem)] w-full max-w-sm overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-left"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-bold leading-[1.3] tracking-tight text-black">
              QR Code
            </h2>
            <p className="mt-1 text-sm font-medium leading-[1.5] text-black/50">
              {booking.ruangan}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-black/40 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <Icon icon="bx:x" aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">
          <div className="mx-auto h-52 w-52">
            <Icon
              icon="carbon:qr-code"
              aria-hidden="true"
              className="h-full w-full text-black"
            />
          </div>
          <p className="mt-4 text-center text-sm font-semibold text-black">
            {booking.id}
          </p>
        </div>
      </div>
    </div>
  );
}

function ActiveTicketCard({ booking, onShowQr }) {
  const navigate = useNavigate();
  const detailPath = `/user/tiket-saya/${booking.id}`;

  const handleNavigate = () => navigate(detailPath);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleNavigate}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleNavigate();
        }
      }}
      className="flex min-h-23 w-full cursor-pointer items-stretch rounded-xl border border-black/10 px-5 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
    >
      <div className="flex w-20 shrink-0 items-center justify-center">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onShowQr(booking);
          }}
          aria-label={`Tampilkan QR Code ${booking.id}`}
          className="h-15 w-15 shrink-0 cursor-pointer border-0 bg-transparent p-0 text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <Icon
            icon="carbon:qr-code"
            aria-hidden="true"
            className="h-full w-full text-black"
          />
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center border-black/10">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="m-0 text-[20px] font-semibold leading-[1.3] text-black">
              {booking.ruangan}
            </h3>
            <p className="mt-1 text-[16px] font-medium leading-[1.4] text-black/40">
              {booking.kursi}
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-light-purple px-4 py-1.5 text-[12px] font-semibold leading-none text-white">
            {booking.status}
          </span>
        </div>

        <p className="mt-10 text-right font-medium text-[13px] leading-[1.4] text-black/40">
          {formatTanggal(booking.tanggalPenggunaan)}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const greeting = getGreeting(loadedAt.getHours());
  const [qrTarget, setQrTarget] = useState(null);

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          {greeting}, {CURRENT_USER.name}
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          {formatTanggal(loadedAt)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
        {SUMMARY.map((item) => (
          <SummaryCard key={item.label} {...item} />
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-5">
        <section>
          <h3 className="mb-4 text-[16px] font-semibold leading-[1.3] text-black">
            Booking Aktif
          </h3>

          {ACTIVE_BOOKINGS.length === 0 ? (
            <div className="rounded-xl border border-black/10 bg-white">
              <EmptyState
                icon="bx:ticket"
                title="Kamu tidak punya tiket yang aktif."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {ACTIVE_BOOKINGS.map((booking) => (
                <ActiveTicketCard
                  key={booking.id}
                  booking={booking}
                  onShowQr={setQrTarget}
                />
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-black/10 bg-white">
          <SectionHeader
            title="Transaksi Terbaru"
            to="/user/riwayat-transaksi"
          />

          {RECENT_TRANSACTIONS.length === 0 ? (
            <EmptyState
              icon="reicon:bill-filled"
              title="Belum ada transaksi."
              description="Transaksi booking dan Mee Food kamu akan tampil di sini."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse">
                <thead>
                  <tr className="border-y border-black/10">
                    <th scope="col" className={thClass}>
                      Kode Transaksi
                    </th>
                    <th scope="col" className={thClass}>
                      Jenis Transaksi
                    </th>
                    <th scope="col" className={thClass}>
                      Tanggal Transaksi
                    </th>
                    <th scope="col" className={thClass}>
                      Metode Pembayaran
                    </th>
                    <th scope="col" className={thClass}>
                      Total Pembayaran
                    </th>
                    <th scope="col" className={thClass}>
                      Status Pembayaran
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {RECENT_TRANSACTIONS.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-black/10 last:border-0"
                    >
                      <td className={`${tdClass} font-semibold`}>
                        {transaction.id}
                      </td>
                      <td className={tdClass}>
                        <JenisBadge jenis={transaction.jenis} />
                      </td>
                      <td className={`${tdClass} text-black/70`}>
                        {formatTanggal(transaction.tanggal)}
                      </td>
                      <td className={`${tdClass} text-black/70`}>
                        {transaction.metode}
                      </td>
                      <td className={`${tdClass} font-semibold`}>
                        {formatRupiah(transaction.total)}
                      </td>
                      <td className={tdClass}>
                        <StatusBadge status={transaction.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {qrTarget && (
        <QrModal booking={qrTarget} onClose={() => setQrTarget(null)} />
      )}
    </section>
  );
}
