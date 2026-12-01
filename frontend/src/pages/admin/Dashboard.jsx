import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";

const stats = [
  { label: "Total Booking", value: "1.284", icon: "bx:calendar" },
  { label: "Total Pendapatan", value: "Rp 48.750.000", icon: "bx:wallet" },
  { label: "Total Pengguna", value: "3.512", icon: "bx:group" },
  { label: "Total Ruangan", value: "24", icon: "bx:building" },
];

const recentBookings = [
  {
    id: "MT-20261201-001",
    user: "Nadia Putri",
    room: "Meeting Room A",
    date: "01 Des 2026",
    status: "Aktif",
  },
  {
    id: "MT-20261201-002",
    user: "Rizky Pratama",
    room: "Individual Desk B12",
    date: "01 Des 2026",
    status: "Menunggu",
  },
  {
    id: "MT-20261130-014",
    user: "Salsabila Rahma",
    room: "Private Room C",
    date: "30 Nov 2026",
    status: "Selesai",
  },
  {
    id: "MT-20261130-009",
    user: "Bagas Saputra",
    room: "Meeting Room B",
    date: "30 Nov 2026",
    status: "Dibatalkan",
  },
];

const recentTransactions = [
  {
    id: "TRX-20261201-021",
    user: "Nadia Putri",
    date: "01 Des 2026",
    total: "Rp 150.000",
    status: "Lunas",
  },
  {
    id: "TRX-20261201-020",
    user: "Rizky Pratama",
    date: "01 Des 2026",
    total: "Rp 75.000",
    status: "Menunggu",
  },
  {
    id: "TRX-20261130-118",
    user: "Salsabila Rahma",
    date: "30 Nov 2026",
    total: "Rp 240.000",
    status: "Lunas",
  },
  {
    id: "TRX-20261130-112",
    user: "Bagas Saputra",
    date: "30 Nov 2026",
    total: "Rp 45.000",
    status: "Gagal",
  },
];

const badgeStyles = {
  Aktif: "bg-primary/10 text-primary",
  Lunas: "bg-primary/10 text-primary",
  Menunggu: "bg-black/5 text-black/60",
  Selesai: "bg-black/5 text-black/40",
  Dibatalkan: "bg-black/5 text-black/40",
  Gagal: "bg-black/5 text-black/40",
};

const thClass =
  "whitespace-nowrap px-5 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-6";
const tdClass =
  "whitespace-nowrap px-5 py-3.5 text-left text-[14px] font-medium text-black sm:px-6";

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${
        badgeStyles[status] ?? "bg-black/5 text-black/60"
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

function SectionHeader({ title, to }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6">
      <h3 className="m-0 text-[16px] font-semibold leading-[1.3] text-black">
        {title}
      </h3>
      <Link
        to={to}
        className="shrink-0 text-[13px] font-semibold text-primary hover:underline"
      >
        Lihat Semua
      </Link>
    </div>
  );
}

export default function Dashboard() {
  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Dashboard
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Ringkasan aktivitas booking dan transaksi di meeThink
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-5">
        <section className="rounded-xl border border-black/10 bg-white">
          <SectionHeader title="Booking Terbaru" to="/admin/kelola-booking" />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr className="border-y border-black/10">
                  <th scope="col" className={thClass}>
                    ID Booking
                  </th>
                  <th scope="col" className={thClass}>
                    Nama Pengguna
                  </th>
                  <th scope="col" className={thClass}>
                    Ruangan
                  </th>
                  <th scope="col" className={thClass}>
                    Tanggal Booking
                  </th>
                  <th scope="col" className={thClass}>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-black/10 last:border-0"
                  >
                    <td className={tdClass}>{booking.id}</td>
                    <td className={tdClass}>{booking.user}</td>
                    <td className={tdClass}>{booking.room}</td>
                    <td className={tdClass}>{booking.date}</td>
                    <td className={tdClass}>
                      <StatusBadge status={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-black/10 bg-white">
          <SectionHeader
            title="Ringkasan Transaksi"
            to="/admin/kelola-transaksi"
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr className="border-y border-black/10">
                  <th scope="col" className={thClass}>
                    ID Transaksi
                  </th>
                  <th scope="col" className={thClass}>
                    Nama Pengguna
                  </th>
                  <th scope="col" className={thClass}>
                    Tanggal Transaksi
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
                {recentTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-black/10 last:border-0"
                  >
                    <td className={tdClass}>{transaction.id}</td>
                    <td className={tdClass}>{transaction.user}</td>
                    <td className={tdClass}>{transaction.date}</td>
                    <td className={tdClass}>{transaction.total}</td>
                    <td className={tdClass}>
                      <StatusBadge status={transaction.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
