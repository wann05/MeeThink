import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";

const badgeStyles = {
  "Belum check-in": "bg-primary/10 text-primary",
  "Check-in": "bg-primary/10 text-primary",
  Pending: "bg-amber-50 text-amber-700",
  Berhasil: "bg-emerald-50 text-emerald-700",
  Lunas: "bg-primary/10 text-primary",
  Menunggu: "bg-black/5 text-black/60",
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Selesai: "bg-black/5 text-black/40",
  Dibatalkan: "bg-black/5 text-black/40",
  Kadaluwarsa: "bg-red-50 text-red-600",
  Gagal: "bg-red-50 text-red-600",
};

const thClass =
  "whitespace-nowrap px-5 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-6";
const tdClass =
  "whitespace-nowrap px-5 py-3.5 text-left text-[14px] font-medium text-black sm:px-6";

function formatNumber(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

function formatDate(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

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
  const { authFetch } = useAuth();
  const [stats, setStats] = useState({
    totalBooking: 0,
    totalPendapatan: 0,
    totalPengguna: 0,
    totalRuangan: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function muatDashboard() {
      try {
        const response = await authFetch("/admin/dashboard");
        const data = response?.data ?? response;
        if (!active) return;
        setStats({
          totalBooking: Number(data?.stats?.totalBooking) || 0,
          totalPendapatan: Number(data?.stats?.totalPendapatan) || 0,
          totalPengguna: Number(data?.stats?.totalPengguna) || 0,
          totalRuangan: Number(data?.stats?.totalRuangan) || 0,
        });
        setRecentBookings(
          (Array.isArray(data?.recentBookings) ? data.recentBookings : []).map(
            (booking) => ({
              id: booking?.id || "-",
              user: booking?.user || "-",
              room: booking?.room || "-",
              date: formatDate(booking?.date),
              status: booking?.status || "-",
            }),
          ),
        );
        setRecentTransactions(
          (
            Array.isArray(data?.recentTransactions)
              ? data.recentTransactions
              : []
          ).map((transaction) => ({
            id: transaction?.id || "-",
            user: transaction?.user || "-",
            date: formatDate(transaction?.date),
            total: formatRupiah(transaction?.total),
            status: transaction?.status || "-",
          })),
        );
      } catch (err) {
        if (active) setError(err?.message || "Gagal memuat dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    }

    muatDashboard();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const statCards = [
    { label: "Total Booking", value: formatNumber(stats.totalBooking), icon: "bx:calendar" },
    {
      label: "Total Pendapatan",
      value: formatRupiah(stats.totalPendapatan),
      icon: "bx:wallet",
    },
    { label: "Total Pengguna", value: formatNumber(stats.totalPengguna), icon: "bx:group" },
    { label: "Total Ruangan", value: formatNumber(stats.totalRuangan), icon: "bx:building" },
  ];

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

      {loading ? (
        <p className="text-sm font-medium text-black/50">Memuat dashboard...</p>
      ) : error ? (
        <p className="text-sm font-medium text-red-600">{error}</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
            {statCards.map((stat) => (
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
                    {recentBookings.length > 0 ? (
                      recentBookings.map((booking) => (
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
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className={`${tdClass} text-center text-black/50`}>
                          Belum ada booking terbaru.
                        </td>
                      </tr>
                    )}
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
                    {recentTransactions.length > 0 ? (
                      recentTransactions.map((transaction) => (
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
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className={`${tdClass} text-center text-black/50`}>
                          Belum ada transaksi terbaru.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </section>
  );
}
