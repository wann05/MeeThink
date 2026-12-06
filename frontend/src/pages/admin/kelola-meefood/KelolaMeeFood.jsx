import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useMeeFood } from "../../../context/useMeeFood.js";
import {
  formatRupiah,
  isSameDay,
  isSameMonth,
  STATUS_PESANAN_OPTIONS,
} from "../../../data/meeFood.js";
import {
  AdminModal,
  DummyQrCode,
  fieldClass,
  FilterSelect,
  OrderStatusBadge,
  tdClass,
  thClass,
} from "../../../components/admin/meeFood/ui.jsx";

function StatCard({ label, value, icon }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium leading-[1.4] text-black/50">
          {label}
        </p>
        <Icon icon={icon} aria-hidden="true" className="h-5 w-5 text-primary" />
      </div>
      <p className="m-0 mt-4 whitespace-nowrap text-[26px] font-bold leading-none tracking-tight text-black">
        {value}
      </p>
    </article>
  );
}

function QrPaymentModal({ order, onConfirm, onClose }) {
  const paid = order.status === "Selesai";

  return (
    <AdminModal
      open
      title="QR Pembayaran"
      description={`Pesanan ${order.id}`}
      onClose={onClose}
      width="max-w-sm"
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-xl border border-black/10 bg-white p-3">
          <DummyQrCode value={order.qrValue} />
        </div>
        <p className="m-0 mt-4 text-center text-[13px] font-semibold text-black">
          {order.id}
        </p>
        <p className="m-0 mt-1 text-center text-[13px] font-medium text-black/50">
          {order.namaPemesan} • {formatRupiah(order.total)}
        </p>
        <p className="m-0 mt-2 text-center text-[11px] font-medium text-black/40">
          QR Code dummy untuk simulasi pembayaran.
        </p>
        <div className="mt-3 flex justify-center">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-black/25 hover:text-black"
        >
          Tutup
        </button>
        {!paid && (
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
          >
            Konfirmasi Pembayaran
          </button>
        )}
      </div>
    </AdminModal>
  );
}

function CashPaymentDialog({ order, onConfirm, onClose }) {
  return (
    <AdminModal
      open
      title="Konfirmasi Pembayaran"
      description={`Pesanan ${order.id}`}
      onClose={onClose}
      width="max-w-sm"
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="rounded-lg border border-black/10 bg-black/[0.015] p-4">
          <div className="flex items-start justify-between gap-3">
            <span className="text-[12px] font-medium text-black/50">
              Nama Pemesan
            </span>
            <span className="text-right text-[13px] font-semibold text-black">
              {order.namaPemesan}
            </span>
          </div>
          <div className="mt-2 flex items-start justify-between gap-3">
            <span className="text-[12px] font-medium text-black/50">
              Total Pembayaran
            </span>
            <span className="text-right text-[13px] font-semibold text-primary">
              {formatRupiah(order.total)}
            </span>
          </div>
        </div>
        <p className="m-0 mt-4 text-sm font-semibold text-black">
          Apakah pembayaran sudah diterima?
        </p>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-black/25 hover:text-black"
        >
          Belum Bayar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
        >
          Sudah Bayar
        </button>
      </div>
    </AdminModal>
  );
}

export default function KelolaMeeFood() {
  const { orders, confirmPayment } = useMeeFood();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua Status");
  const [qrTarget, setQrTarget] = useState(null);
  const [cashTarget, setCashTarget] = useState(null);

  const stats = useMemo(() => {
    const current = new Date();
    return orders.reduce(
      (accumulator, order) => {
        if (isSameDay(order.createdAt, current)) accumulator.today += 1;
        if (isSameMonth(order.createdAt, current)) accumulator.month += 1;
        return accumulator;
      },
      { today: 0, month: 0 },
    );
  }, [orders]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...orders]
      .filter((order) => {
        const matchSearch =
          !query ||
          order.namaPemesan.toLowerCase().includes(query) ||
          order.meja.toLowerCase().includes(query);
        const matchStatus =
          status === "Semua Status" || order.status === status;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [orders, search, status]);

  const filtersActive = search.trim() !== "" || status !== "Semua Status";

  const resetFilters = () => {
    setSearch("");
    setStatus("Semua Status");
  };

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
            Kelola Mee Food
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
            Pantau pesanan makanan dan minuman meeThink
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() =>
              navigate("/admin/kelola-mee-food/buat-pesanan")
            }
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
          >
            <Icon icon="lucide:plus" className="h-4 w-4" />
            Buat Pesanan
          </button>
          <button
            type="button"
            onClick={() => navigate("/admin/kelola-mee-food/kelola-menu")}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-black/15 px-4 py-2.5 text-sm font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
          >
            <Icon icon="lucide:utensils" className="h-4 w-4" />
            Kelola Menu
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        <StatCard
          label="Total Pesanan Hari Ini"
          value={stats.today}
          icon="lucide:shopping-bag"
        />
        <StatCard
          label="Total Pesanan Bulan Ini"
          value={stats.month}
          icon="lucide:calendar-days"
        />
      </div>

      <section className="mt-6 rounded-xl border border-black/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-black/10 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full xl:max-w-xs">
            <Icon
              icon="lucide:search"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama pemesan atau nomor meja..."
              aria-label="Cari nama pemesan atau nomor meja"
              className={`${fieldClass} pl-9`}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <FilterSelect
              value={status}
              onChange={setStatus}
              label="Filter status pesanan"
              className="w-full sm:w-52"
            >
              {STATUS_PESANAN_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>

            <button
              type="button"
              onClick={resetFilters}
              disabled={!filtersActive}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70"
            >
              <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.03]">
              <Icon icon="lucide:search-x" className="h-6 w-6 text-black/30" />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Pesanan tidak ditemukan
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
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead>
                <tr className="border-b border-black/10 bg-black/[0.015]">
                  <th scope="col" className={thClass}>
                    Pembayaran
                  </th>
                  <th scope="col" className={thClass}>
                    Nama Pemesan
                  </th>
                  <th scope="col" className={thClass}>
                    Pesanan
                  </th>
                  <th scope="col" className={thClass}>
                    Total Harga
                  </th>
                  <th scope="col" className={thClass}>
                    Status
                  </th>
                  <th scope="col" className={thClass}>
                    Nomor Meja/Ruangan
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-black/10 last:border-0"
                  >
                    <td className={tdClass}>
                      {order.metodePembayaran === "QRIS" ? (
                        <button
                          type="button"
                          onClick={() => setQrTarget(order)}
                          aria-label={`Lihat QR pembayaran ${order.id}`}
                          title={`Lihat QR pembayaran ${order.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                        >
                          <Icon icon="lucide:qr-code" className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setCashTarget(order)}
                          aria-label={`Konfirmasi pembayaran tunai ${order.id}`}
                          title={`Konfirmasi pembayaran tunai ${order.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                        >
                          <Icon icon="lucide:banknote" className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                    <td className={tdClass}>{order.namaPemesan}</td>
                    <td className={tdClass}>
                      <div className="flex max-w-[280px] flex-col gap-0.5">
                        {order.items.slice(0, 2).map((item, index) => (
                          <span key={`${item.menuId}-${index}`}>
                            {item.nama} ({item.jumlah}x)
                          </span>
                        ))}
                        {order.items.length > 2 && (
                          <span className="text-[12px] font-medium text-black/40">
                            +{order.items.length - 2} menu lainnya
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={tdClass}>{formatRupiah(order.total)}</td>
                    <td className={tdClass}>
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className={`${tdClass} text-black/70`}>{order.meja}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {qrTarget && (
        <QrPaymentModal
          order={qrTarget}
          onConfirm={() => {
            confirmPayment(qrTarget.id);
            setQrTarget(null);
          }}
          onClose={() => setQrTarget(null)}
        />
      )}

      {cashTarget && (
        <CashPaymentDialog
          order={cashTarget}
          onConfirm={() => {
            confirmPayment(cashTarget.id);
            setCashTarget(null);
          }}
          onClose={() => setCashTarget(null)}
        />
      )}
    </section>
  );
}
