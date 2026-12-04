import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { formatRupiah } from "../../data/meeFood.js";

const PER_PAGE = 10;

const JENIS_OPTIONS = ["Semua Jenis", "Booking Ruangan", "Mee Food"];
const STATUS_OPTIONS = [
  "Semua Status",
  "Menunggu Pembayaran",
  "Berhasil",
  "Gagal",
];
const METODE_OPTIONS = [
  "Semua Metode",
  "QRIS",
  "Bayar di Kasir",
  "Transfer Bank",
];

const STATUS_BADGE_STYLES = {
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Berhasil: "bg-emerald-50 text-emerald-700",
  Gagal: "bg-red-50 text-red-600",
};

const JENIS_BADGE_STYLES = {
  "Booking Ruangan": "bg-primary/10 text-primary",
  "Mee Food": "bg-navy/10 text-navy",
};

const METODE_LABELS = {
  QRIS: "QRIS",
  "Bayar di Kasir": "Cash",
  "Transfer Bank": "Transfer Bank",
};

const fieldClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black placeholder:font-normal placeholder:text-black/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";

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

function formatDate(date) {
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

const RAW_TRANSACTIONS = [
  {
    tanggal: dateAt(0, 18, 12),
    jenis: "Mee Food",
    nama: "Alya Putri",
    email: "alya.putri@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 66000,
    pesanan: {
      kode: makeCode("MF", dateAt(0, 18, 12), 1),
      meja: "Meja 12",
      items: [
        { nama: "Nasi Goreng", jumlah: 2, harga: 25000 },
        { nama: "Es Teh", jumlah: 2, harga: 8000 },
      ],
    },
  },
  {
    tanggal: dateAt(0, 16, 40),
    jenis: "Mee Food",
    nama: "Rizky Pratama",
    email: "rizky.pratama@email.com",
    metode: "QRIS",
    status: "Menunggu Pembayaran",
    total: 60000,
    pesanan: {
      kode: makeCode("MF", dateAt(0, 16, 40), 2),
      meja: "Meeting Room A",
      items: [
        { nama: "Mie Goreng", jumlah: 1, harga: 24000 },
        { nama: "Kopi Susu", jumlah: 1, harga: 18000 },
        { nama: "Kentang Goreng", jumlah: 1, harga: 18000 },
      ],
    },
  },
  {
    tanggal: dateAt(0, 14, 20),
    jenis: "Booking Ruangan",
    nama: "Alya Nabila",
    email: "alya.nabila@email.com",
    metode: "Transfer Bank",
    status: "Menunggu Pembayaran",
    total: 400000,
    booking: {
      kode: makeCode("MT", dateAt(2, 10, 0), 5),
      ruangan: "Conference Room B",
      tanggalPenggunaan: dateAt(2, 10, 0),
      mulai: "10:00",
      selesai: "12:00",
      durasi: "2 jam",
    },
  },
  {
    tanggal: dateAt(0, 13, 20),
    jenis: "Mee Food",
    nama: "Nadia Putri",
    email: "nadia.putri@email.com",
    metode: "Bayar di Kasir",
    status: "Berhasil",
    total: 102000,
    pesanan: {
      kode: makeCode("MF", dateAt(0, 13, 20), 3),
      meja: "Meja 05",
      items: [
        { nama: "Ayam Geprek", jumlah: 1, harga: 28000 },
        { nama: "Air Mineral", jumlah: 2, harga: 6000 },
        { nama: "Jus Jeruk", jumlah: 1, harga: 15000 },
        { nama: "Roti Bakar", jumlah: 1, harga: 15000 },
        { nama: "Pisang Goreng", jumlah: 2, harga: 16000 },
      ],
    },
  },
  {
    tanggal: dateAt(0, 11, 5),
    jenis: "Booking Ruangan",
    nama: "Rizky Pratama",
    email: "rizky.pratama@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 20000,
    booking: {
      kode: makeCode("MT", dateAt(0, 13, 0), 2),
      ruangan: "Individual Desk B12",
      tanggalPenggunaan: dateAt(0, 13, 0),
      mulai: "13:00",
      selesai: "15:00",
      durasi: "2 jam",
    },
  },
  {
    tanggal: dateAt(0, 9, 30),
    jenis: "Mee Food",
    nama: "Salsabila Rahma",
    email: "salsabila.rahma@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 51000,
    pesanan: {
      kode: makeCode("MF", dateAt(0, 9, 30), 5),
      meja: "Meja 03",
      items: [
        { nama: "Kopi Susu", jumlah: 2, harga: 18000 },
        { nama: "Roti Bakar", jumlah: 1, harga: 15000 },
      ],
    },
  },
  {
    tanggal: dateAt(-1, 19, 10),
    jenis: "Mee Food",
    nama: "Reza Maulana",
    email: "reza.maulana@email.com",
    metode: "Bayar di Kasir",
    status: "Berhasil",
    total: 54000,
    pesanan: {
      kode: makeCode("MF", dateAt(-1, 19, 10), 6),
      meja: "Meja 15",
      items: [
        { nama: "Mie Goreng", jumlah: 2, harga: 24000 },
        { nama: "Air Mineral", jumlah: 1, harga: 6000 },
      ],
    },
  },
  {
    tanggal: dateAt(-1, 15, 0),
    jenis: "Booking Ruangan",
    nama: "Citra Dewi",
    email: "citra.dewi@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 200000,
    booking: {
      kode: makeCode("MT", dateAt(-1, 10, 0), 7),
      ruangan: "Meeting Room B",
      tanggalPenggunaan: dateAt(-1, 10, 0),
      mulai: "10:00",
      selesai: "12:00",
      durasi: "2 jam",
    },
  },
  {
    tanggal: dateAt(-1, 14, 45),
    jenis: "Mee Food",
    nama: "Dinda Ayu",
    email: "dinda.ayu@email.com",
    metode: "QRIS",
    status: "Menunggu Pembayaran",
    total: 80000,
    pesanan: {
      kode: makeCode("MF", dateAt(-1, 14, 45), 7),
      meja: "Meeting Room B",
      items: [
        { nama: "Ayam Geprek", jumlah: 2, harga: 28000 },
        { nama: "Es Teh", jumlah: 3, harga: 8000 },
      ],
    },
  },
  {
    tanggal: dateAt(-1, 10, 15),
    jenis: "Booking Ruangan",
    nama: "Bagas Saputra",
    email: "bagas.saputra@email.com",
    metode: "Transfer Bank",
    status: "Berhasil",
    total: 120000,
    booking: {
      kode: makeCode("MT", dateAt(-1, 8, 0), 4),
      ruangan: "Discussion Room",
      tanggalPenggunaan: dateAt(-1, 8, 0),
      mulai: "08:00",
      selesai: "10:00",
      durasi: "2 jam",
    },
  },
  {
    tanggal: dateAt(-2, 16, 5),
    jenis: "Booking Ruangan",
    nama: "Andi Wijaya",
    email: "andi.wijaya@email.com",
    metode: "QRIS",
    status: "Gagal",
    total: 80000,
    booking: {
      kode: makeCode("MT", dateAt(1, 13, 0), 12),
      ruangan: "Group Desk 1",
      tanggalPenggunaan: dateAt(1, 13, 0),
      mulai: "13:00",
      selesai: "15:00",
      durasi: "2 jam",
    },
  },
  {
    tanggal: dateAt(-2, 10, 15),
    jenis: "Mee Food",
    nama: "Fajar Nugroho",
    email: "fajar.nugroho@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 61000,
    pesanan: {
      kode: makeCode("MF", dateAt(-2, 10, 15), 8),
      meja: "Meja 07",
      items: [
        { nama: "Nasi Goreng", jumlah: 1, harga: 25000 },
        { nama: "Kentang Goreng", jumlah: 1, harga: 18000 },
        { nama: "Kopi Susu", jumlah: 1, harga: 18000 },
      ],
    },
  },
  {
    tanggal: dateAt(-3, 12, 30),
    jenis: "Mee Food",
    nama: "Maya Sari",
    email: "maya.sari@email.com",
    metode: "Bayar di Kasir",
    status: "Gagal",
    total: 48000,
    pesanan: {
      kode: makeCode("MF", dateAt(-3, 12, 30), 9),
      meja: "Meja 02",
      items: [
        { nama: "Pisang Goreng", jumlah: 2, harga: 16000 },
        { nama: "Es Teh", jumlah: 2, harga: 8000 },
      ],
    },
  },
  {
    tanggal: dateAt(-3, 15, 0),
    jenis: "Booking Ruangan",
    nama: "Intan Permata",
    email: "intan.permata@email.com",
    metode: "Transfer Bank",
    status: "Berhasil",
    total: 105000,
    booking: {
      kode: makeCode("MT", dateAt(-3, 15, 0), 9),
      ruangan: "Study Room A",
      tanggalPenggunaan: dateAt(-3, 15, 0),
      mulai: "15:00",
      selesai: "18:00",
      durasi: "3 jam",
    },
  },
  {
    tanggal: dateAt(-6, 15, 50),
    jenis: "Mee Food",
    nama: "Rangga Pratama",
    email: "rangga.pratama@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 60000,
    pesanan: {
      kode: makeCode("MF", dateAt(-6, 15, 50), 10),
      meja: "Meja 11",
      items: [
        { nama: "Roti Bakar", jumlah: 2, harga: 15000 },
        { nama: "Jus Jeruk", jumlah: 2, harga: 15000 },
      ],
    },
  },
  {
    tanggal: dateAt(-10, 9, 0),
    jenis: "Booking Ruangan",
    nama: "Maya Sari",
    email: "maya.sari@email.com",
    metode: "Transfer Bank",
    status: "Berhasil",
    total: 800000,
    booking: {
      kode: makeCode("MT", dateAt(-10, 9, 0), 11),
      ruangan: "Conference Room A",
      tanggalPenggunaan: dateAt(-10, 9, 0),
      mulai: "09:00",
      selesai: "13:00",
      durasi: "4 jam",
    },
  },
  {
    tanggal: dateAt(-12, 11, 20),
    jenis: "Mee Food",
    nama: "Intan Permata",
    email: "intan.permata@email.com",
    metode: "QRIS",
    status: "Berhasil",
    total: 90000,
    pesanan: {
      kode: makeCode("MF", dateAt(-12, 11, 20), 11),
      meja: "Study Room C",
      items: [
        { nama: "Mie Goreng", jumlah: 3, harga: 24000 },
        { nama: "Air Mineral", jumlah: 3, harga: 6000 },
      ],
    },
  },
  {
    tanggal: dateAt(-20, 16, 5),
    jenis: "Mee Food",
    nama: "Yoga Saputra",
    email: "yoga.saputra@email.com",
    metode: "Bayar di Kasir",
    status: "Berhasil",
    total: 36000,
    pesanan: {
      kode: makeCode("MF", dateAt(-20, 16, 5), 12),
      meja: "Meja 09",
      items: [
        { nama: "Ayam Geprek", jumlah: 1, harga: 28000 },
        { nama: "Es Teh", jumlah: 1, harga: 8000 },
      ],
    },
  },
];

const INITIAL_TRANSACTIONS = (() => {
  const counters = {};
  return RAW_TRANSACTIONS.map((seed) => {
    const key = dateKey(seed.tanggal);
    counters[key] = (counters[key] ?? 0) + 1;
    return {
      ...seed,
      id: `TRX-${key}-${String(counters[key]).padStart(3, "0")}`,
      kodeSumber:
        seed.jenis === "Booking Ruangan"
          ? seed.booking.kode
          : seed.pesanan.kode,
    };
  });
})();

function JenisBadge({ jenis }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        JENIS_BADGE_STYLES[jenis] ?? "bg-black/5 text-black/60"
      }`}
    >
      {jenis}
    </span>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        STATUS_BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium leading-[1.4] text-black/50">
          {label}
        </p>
        <Icon icon={icon} aria-hidden="true" className="h-5 w-5 text-primary" />
      </div>
      <p className="m-0 mt-4 whitespace-nowrap text-[24px] font-bold leading-none tracking-tight text-black xl:text-[26px]">
        {value}
      </p>
    </article>
  );
}

function FilterSelect({ value, onChange, label, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className={`${fieldClass} cursor-pointer appearance-none pr-9`}
      >
        {children}
      </select>
      <Icon
        icon="lucide:chevron-down"
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
      />
    </div>
  );
}

function AdminModal({
  open,
  title,
  description,
  onClose,
  width = "max-w-2xl",
  children,
}) {
  useEffect(() => {
    if (!open) return undefined;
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
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`my-auto flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-2xl border border-black/10 bg-white`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/10 px-5 py-4 sm:px-6">
          <div>
            <h3 className="m-0 text-[17px] font-bold leading-[1.3] text-black">
              {title}
            </h3>
            {description && (
              <p className="mt-1 text-[13px] font-medium leading-[1.5] text-black/50">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex shrink-0 items-center justify-center rounded-lg p-1.5 text-black/40 transition-colors hover:bg-black/5 hover:text-black"
          >
            <Icon icon="lucide:x" className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function DetailItem({ label, children }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold text-black/40">{label}</dt>
      <dd className="mt-1 text-[14px] font-semibold text-black">{children}</dd>
    </div>
  );
}

function TransactionDetail({ transaction, onClose }) {
  const isBooking = transaction.jenis === "Booking Ruangan";

  return (
    <AdminModal
      open
      title="Detail Transaksi"
      description={transaction.id}
      onClose={onClose}
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold text-black/40">
              Kode Transaksi
            </p>
            <p className="mt-1 text-[16px] font-bold text-black">
              {transaction.id}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <JenisBadge jenis={transaction.jenis} />
            <StatusBadge status={transaction.status} />
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-black/10 pt-5 sm:grid-cols-2">
          <DetailItem label="Nama Pengguna">{transaction.nama}</DetailItem>
          <DetailItem label="Email Pengguna">{transaction.email}</DetailItem>
          <DetailItem label="Tanggal Transaksi">
            {formatDate(transaction.tanggal)}
          </DetailItem>
          <DetailItem label="Jenis Transaksi">
            <JenisBadge jenis={transaction.jenis} />
          </DetailItem>
          <DetailItem label="Metode Pembayaran">
            {METODE_LABELS[transaction.metode] ?? transaction.metode}
          </DetailItem>
          <DetailItem label="Status Pembayaran">
            <StatusBadge status={transaction.status} />
          </DetailItem>
          <DetailItem label="Total Pembayaran">
            {formatRupiah(transaction.total)}
          </DetailItem>
        </dl>

        {isBooking ? (
          <div className="mt-6">
            <h4 className="m-0 text-[14px] font-bold text-black">
              Informasi Booking
            </h4>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-black/10 pt-4 sm:grid-cols-2">
              <DetailItem label="Kode Booking">
                {transaction.booking.kode}
              </DetailItem>
              <DetailItem label="Nama Ruangan">
                {transaction.booking.ruangan}
              </DetailItem>
              <DetailItem label="Tanggal Penggunaan">
                {formatDate(transaction.booking.tanggalPenggunaan)}
              </DetailItem>
              <DetailItem label="Durasi Penggunaan">
                {transaction.booking.durasi}
              </DetailItem>
              <DetailItem label="Waktu Mulai">
                {transaction.booking.mulai}
              </DetailItem>
              <DetailItem label="Waktu Selesai">
                {transaction.booking.selesai}
              </DetailItem>
            </dl>
          </div>
        ) : (
          <div className="mt-6">
            <h4 className="m-0 text-[14px] font-bold text-black">
              Rincian Mee Food
            </h4>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-black/10 pt-4 sm:grid-cols-2">
              <DetailItem label="Kode Pesanan">
                {transaction.pesanan.kode}
              </DetailItem>
              <DetailItem label="Nomor Meja/Ruangan">
                {transaction.pesanan.meja}
              </DetailItem>
            </dl>

            <div className="mt-4 overflow-x-auto rounded-xl border border-black/10">
              <table className="w-full min-w-[420px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-black/[0.015]">
                    <th scope="col" className={thClass}>
                      Menu
                    </th>
                    <th scope="col" className={`${thClass} text-right`}>
                      Jumlah
                    </th>
                    <th scope="col" className={`${thClass} text-right`}>
                      Harga
                    </th>
                    <th scope="col" className={`${thClass} text-right`}>
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transaction.pesanan.items.map((item) => (
                    <tr
                      key={item.nama}
                      className="border-b border-black/10 last:border-0"
                    >
                      <td className={tdClass}>{item.nama}</td>
                      <td className={`${tdClass} text-right text-black/70`}>
                        {item.jumlah}
                      </td>
                      <td className={`${tdClass} text-right text-black/70`}>
                        {formatRupiah(item.harga)}
                      </td>
                      <td className={`${tdClass} text-right`}>
                        {formatRupiah(item.harga * item.jumlah)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-black/10 bg-black/[0.015] px-4 py-3">
              <span className="text-[13px] font-semibold text-black/50">
                Total Pembayaran
              </span>
              <span className="text-[15px] font-bold text-primary">
                {formatRupiah(transaction.total)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5"
        >
          Tutup
        </button>
      </div>
    </AdminModal>
  );
}

export default function KelolaTransaksi() {
  const [transactions] = useState(INITIAL_TRANSACTIONS);
  const [search, setSearch] = useState("");
  const [jenis, setJenis] = useState("Semua Jenis");
  const [status, setStatus] = useState("Semua Status");
  const [metode, setMetode] = useState("Semua Metode");
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState(null);

  const stats = useMemo(() => {
    const now = new Date();
    return transactions.reduce(
      (accumulator, transaction) => {
        accumulator.total += 1;
        if (
          transaction.status === "Berhasil" &&
          isSameMonth(transaction.tanggal, now)
        ) {
          accumulator.pendapatan += transaction.total;
        }
        if (transaction.status === "Menunggu Pembayaran") {
          accumulator.menunggu += 1;
        }
        return accumulator;
      },
      { total: 0, pendapatan: 0, menunggu: 0 },
    );
  }, [transactions]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions
      .filter((transaction) => {
        const matchSearch =
          !query ||
          transaction.id.toLowerCase().includes(query) ||
          transaction.kodeSumber.toLowerCase().includes(query) ||
          transaction.nama.toLowerCase().includes(query);
        const matchJenis = jenis === "Semua Jenis" || transaction.jenis === jenis;
        const matchStatus =
          status === "Semua Status" || transaction.status === status;
        const matchMetode =
          metode === "Semua Metode" || transaction.metode === metode;
        return matchSearch && matchJenis && matchStatus && matchMetode;
      })
      .sort((a, b) => b.tanggal.getTime() - a.tanggal.getTime());
  }, [transactions, search, jenis, status, metode]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PER_PAGE;
  const visibleRows = rows.slice(startIndex, startIndex + PER_PAGE);

  const filtersActive =
    search.trim() !== "" ||
    jenis !== "Semua Jenis" ||
    status !== "Semua Status" ||
    metode !== "Semua Metode";

  const resetFilters = () => {
    setSearch("");
    setJenis("Semua Jenis");
    setStatus("Semua Status");
    setMetode("Semua Metode");
    setPage(1);
  };

  const openDetail = (transaction) => {
    setDetailTarget(transaction);
  };

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-6">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Kelola Transaksi
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Pantau seluruh riwayat transaksi booking ruangan dan Mee Food di
          meeThink
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
        <StatCard
          label="Total Transaksi"
          value={stats.total}
          icon="lucide:receipt-text"
        />
        <StatCard
          label="Total Pendapatan Bulan Ini"
          value={formatRupiah(stats.pendapatan)}
          icon="lucide:wallet"
        />
        <StatCard
          label="Menunggu Pembayaran"
          value={stats.menunggu}
          icon="lucide:hourglass"
        />
      </div>

      <section className="mt-6 rounded-xl border border-black/10 bg-white">
        <div className="grid grid-cols-1 gap-3 border-b border-black/10 p-5 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.8fr)_minmax(150px,1fr)_minmax(180px,1.15fr)_minmax(140px,1fr)_auto] xl:items-center">
          <div className="relative w-full md:col-span-2 xl:col-span-1">
            <Icon
              icon="lucide:search"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari kode transaksi, kode booking/pesanan, atau nama..."
              aria-label="Cari kode transaksi, kode booking atau pesanan, atau nama pengguna"
              className={`${fieldClass} pl-9`}
            />
          </div>

          <FilterSelect
            value={jenis}
            onChange={(value) => {
              setJenis(value);
              setPage(1);
            }}
            label="Filter jenis transaksi"
            className="w-full"
          >
            {JENIS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
            label="Filter status pembayaran"
            className="w-full"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            value={metode}
            onChange={(value) => {
              setMetode(value);
              setPage(1);
            }}
            label="Filter metode pembayaran"
            className="w-full"
          >
            {METODE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {METODE_LABELS[option] ?? option}
              </option>
            ))}
          </FilterSelect>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!filtersActive}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70 xl:w-auto"
          >
            <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
            Reset
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.03]">
              <Icon icon="lucide:search-x" className="h-6 w-6 text-black/30" />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Transaksi tidak ditemukan
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              Coba ubah kata kunci pencarian atau filter yang dipilih.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-black/[0.015]">
                    <th scope="col" className={thClass}>
                      Kode Transaksi
                    </th>
                    <th scope="col" className={thClass}>
                      Nama Pengguna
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
                    <th scope="col" className={`${thClass} text-right`}>
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-black/10 last:border-0"
                    >
                      <td className={`${tdClass} font-semibold`}>
                        {transaction.id}
                      </td>
                      <td className={tdClass}>{transaction.nama}</td>
                      <td className={tdClass}>
                        <JenisBadge jenis={transaction.jenis} />
                      </td>
                      <td className={`${tdClass} text-black/70`}>
                        {formatDate(transaction.tanggal)}
                      </td>
                      <td className={`${tdClass} text-black/70`}>
                        {METODE_LABELS[transaction.metode] ??
                          transaction.metode}
                      </td>
                      <td className={`${tdClass} font-semibold`}>
                        {formatRupiah(transaction.total)}
                      </td>
                      <td className={tdClass}>
                        <StatusBadge status={transaction.status} />
                      </td>
                      <td className={`${tdClass} text-right`}>
                        <button
                          type="button"
                          onClick={() => openDetail(transaction)}
                          aria-label={`Lihat detail transaksi ${transaction.id}`}
                          title={`Lihat detail transaksi ${transaction.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                        >
                          <Icon icon="lucide:eye" className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-black/10 px-5 py-3.5 sm:flex-row">
              <p className="text-[13px] font-medium text-black/50">
                Menampilkan {startIndex + 1}–
                {Math.min(startIndex + PER_PAGE, rows.length)} dari {rows.length}{" "}
                transaksi
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={currentPage === 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="lucide:chevron-left" className="h-4 w-4" />
                </button>
                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setPage(pageNumber)}
                    aria-current={
                      pageNumber === currentPage ? "page" : undefined
                    }
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-[13px] font-semibold transition-colors ${
                      pageNumber === currentPage
                        ? "bg-primary text-white"
                        : "border border-black/10 text-black/60 hover:border-primary/30 hover:text-primary"
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(totalPages, current + 1))
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Halaman berikutnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="lucide:chevron-right" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {detailTarget && (
        <TransactionDetail
          transaction={detailTarget}
          onClose={() => setDetailTarget(null)}
        />
      )}
    </section>
  );
}
