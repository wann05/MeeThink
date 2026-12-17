import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import QRCode from "react-qr-code";
import { useAuth } from "../../../context/authContext.js";
import {
  formatRupiah,
  isSameDay,
  isSameMonth,
  STATUS_PESANAN_OPTIONS,
} from "../../../data/meeFood.js";
import {
  AdminModal,
  fieldClass,
  FilterSelect,
  tdClass,
  thClass,
} from "../../../components/admin/meeFood/ui.jsx";
import { OrderStatusBadge } from "../../../components/Badges.jsx";
import meefoodKosongImage from "../../../assets/img/meefood-kosong.png";
import paymentSuccessImage from "../../../assets/img/payment-success.png";
import paymentFailedImage from "../../../assets/img/payment-failed.png";
import {
  usePopupTransition,
  useRetainedValue,
} from "../../../utils/usePopupTransition.js";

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

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function statusDariPaymentStatus(paymentStatus, status) {
  if (paymentStatus === "berhasil") return "Selesai";
  if (paymentStatus === "menunggu_pembayaran") return "Menunggu Pembayaran";
  if (paymentStatus === "kadaluwarsa") return "Kadaluwarsa";
  if (paymentStatus) return "Gagal";
  return status || "Menunggu Pembayaran";
}

// Sisa waktu bayar MeeFood QRIS (detik), null bila tidak ada batas
// (cash / sudah lunas). Nol berarti pesanan kedaluwarsa.
function useSisaWaktuBayar(expiresAt, aktif) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!aktif || !expiresAt) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [aktif, expiresAt]);

  if (!expiresAt) return null;
  const sisa = Math.ceil((new Date(expiresAt).getTime() - now) / 1000);
  return Math.max(0, sisa);
}

function formatSisaWaktu(detik) {
  const menit = Math.floor(detik / 60);
  const sisaDetik = detik % 60;
  return `${menit}:${String(sisaDetik).padStart(2, "0")}`;
}

function mapOrder(row) {
  return {
    id: row?.id || "-",
    pesananId: row?.pesananId ? String(row.pesananId) : null,
    transaksiId: row?.transaksiId ? String(row.transaksiId) : null,
    transactionCode: row?.transactionCode || "",
    midtransOrderId: row?.midtransOrderId || null,
    createdAt: toDate(row?.createdAt),
    namaPemesan: row?.namaPemesan || "-",
    email: row?.email || "-",
    meja: row?.meja || "-",
    items: (row?.items || []).map((item) => ({
      menuId: item?.menuId ? String(item.menuId) : "",
      nama: item?.nama || "-",
      jumlah: Number(item?.jumlah) || 0,
      harga: Number(item?.harga) || 0,
    })),
    total: Number(row?.total) || 0,
    metodePembayaran: row?.metodePembayaran || "-",
    paymentStatus: row?.paymentStatus || null,
    status: statusDariPaymentStatus(row?.paymentStatus, row?.status),
    qrUrl: row?.qrUrl || "",
    qrString: row?.qrString || "",
    deeplink: row?.deeplink || "",
    redirectUrl: row?.redirectUrl || "",
    actions: row?.actions || [],
    expiresAt: row?.expiresAt || null,
  };
}

function formatTanggal(value) {
  if (!value) return "-";
  return value.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function PaymentSuccessModal({ order: orderInput, open = true, onClose }) {
  const order = useRetainedValue(orderInput);
  const { mounted, visible } = usePopupTransition(open);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!mounted || !order) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pembayaran Berhasil"
        className={`relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-center transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
      >
        <img
          src={paymentSuccessImage}
          alt=""
          draggable="false"
          className="mx-auto h-auto w-48"
        />
        <h2 className="m-0 mt-2 text-xl font-bold leading-[1.3] tracking-tight text-black">
          Pembayaran Berhasil
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.6] text-black/50">
          Pembayaran sudah berhasil.
        </p>
        <p className="m-0 mt-3 text-sm font-semibold text-black">{order.id}</p>
        <p className="m-0 mt-1 text-sm font-medium text-black/50">
          {order.namaPemesan} • {formatRupiah(order.total)}
        </p>
        <div className="mt-3 flex justify-center">
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

function QrPaymentModal({ order: orderInput, open = true, onClose }) {
  const order = useRetainedValue(orderInput);
  const { mounted, visible } = usePopupTransition(open);
  const paid = order?.status === "Selesai";
  const sisaWaktu = useSisaWaktuBayar(order?.expiresAt, !paid);
  const kedaluwarsa =
    !paid &&
    (order?.paymentStatus === "kadaluwarsa" ||
      (sisaWaktu !== null && sisaWaktu <= 0 && order?.expiresAt));
  const qrLink = order?.deeplink || order?.redirectUrl || "";

  const failed = order?.paymentStatus === "gagal";

  useEffect(() => {
    if (!open || (!paid && !failed)) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, paid, failed, onClose]);

  if (!mounted || !order) return null;

  if (paid) {
    return <PaymentSuccessModal order={order} open={open} onClose={onClose} />;
  }

  if (failed) {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pembayaran Gagal"
          className={`relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-center transition-all duration-200 ${
            visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
          }`}
        >
          <img
            src={paymentFailedImage}
            alt=""
            draggable="false"
            className="mx-auto h-auto w-48"
          />
          <h2 className="m-0 mt-2 text-xl font-bold leading-[1.3] tracking-tight text-black">
            Pembayaran Gagal
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.6] text-black/50">
            Pembayaran gagal diproses. Silakan pesan kembali atau coba metode
            pembayaran lain.
          </p>
          <p className="m-0 mt-3 text-sm font-semibold text-black">{order.id}</p>
          <p className="m-0 mt-1 text-sm font-medium text-black/50">
            {order.namaPemesan} • {formatRupiah(order.total)}
          </p>
          <div className="mt-3 flex justify-center">
            <OrderStatusBadge status={order.status} />
          </div>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminModal
      open={open}
      title={kedaluwarsa ? "Pesanan Kadaluwarsa" : "QR Pembayaran"}
      description={`Pesanan ${order.id}`}
      onClose={onClose}
      width="max-w-sm"
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="mx-auto flex h-52 w-52 items-center justify-center rounded-xl border border-black/10 bg-white p-3">
          {kedaluwarsa ? (
            <Icon icon="lucide:timer-off" className="h-16 w-16 text-red-500" />
          ) : paid ? (
            <Icon icon="lucide:check-circle-2" className="h-16 w-16 text-emerald-500" />
          ) : order.qrUrl ? (
            <img
              src={order.qrUrl}
              alt="Kode QR pembayaran"
              className="h-full w-full object-contain"
            />
          ) : order.qrString ? (
            <QRCode value={order.qrString} size={180} style={{ width: "100%", height: "100%" }} />
          ) : (
            <Icon icon="lucide:qr-code" className="h-16 w-16 text-black/30" />
          )}
        </div>
        <p className="m-0 mt-4 text-center text-[13px] font-semibold text-black">
          {order.id}
        </p>
        <p className="m-0 mt-1 text-center text-[13px] font-medium text-black/50">
          {order.namaPemesan} • {formatRupiah(order.total)}
        </p>
        <p className="m-0 mt-2 text-center text-[11px] font-medium text-black/40">
          {paid
            ? "Pembayaran sudah berhasil."
            : kedaluwarsa
              ? "Batas waktu pembayaran sudah lewat. Pesanan ini kedaluwarsa."
              : `Pindai QR ini dengan aplikasi pembayaran. Status akan terkonfirmasi otomatis.${sisaWaktu !== null ? ` Selesaikan dalam ${formatSisaWaktu(sisaWaktu)}.` : ""}`}
        </p>
        {qrLink && !paid && !kedaluwarsa && (
          <a
            href={qrLink}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
          >
            Buka Pembayaran
          </a>
        )}
        <div className="mt-3 flex justify-center">
          <OrderStatusBadge status={order.status} />
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/25 hover:text-black"
        >
          Tutup
        </button>
      </div>
    </AdminModal>
  );
}

function CashPaymentDialog({
  order: orderInput,
  open = true,
  onConfirm,
  onClose,
  loading = false,
  error = "",
}) {
  const order = useRetainedValue(orderInput);
  if (!order) return null;

  return (
    <AdminModal
      open={open}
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
        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-black/10 px-5 py-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-black/25 hover:text-black disabled:cursor-not-allowed disabled:opacity-60"
        >
          Belum Bayar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Sudah Bayar"}
        </button>
      </div>
    </AdminModal>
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

function OrderDetailModal({ order: orderInput, open = true, onClose }) {
  const order = useRetainedValue(orderInput);
  if (!order) return null;

  return (
    <AdminModal
      open={open}
      title="Detail Pesanan"
      description={order.id}
      onClose={onClose}
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold text-black/40">
              Kode Pesanan
            </p>
            <p className="mt-1 text-[16px] font-bold text-black">{order.id}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-black/10 pt-5 sm:grid-cols-2">
          <DetailItem label="Kode Transaksi">
            {order.transactionCode || order.midtransOrderId || "-"}
          </DetailItem>
          <DetailItem label="Nama Pemesan">{order.namaPemesan}</DetailItem>
          <DetailItem label="Email Pemesan">{order.email}</DetailItem>
          <DetailItem label="Nomor Meja/Ruangan">{order.meja}</DetailItem>
          <DetailItem label="Tanggal Pesanan">
            {formatTanggal(order.createdAt)}
          </DetailItem>
          <DetailItem label="Metode Pembayaran">
            {order.metodePembayaran}
          </DetailItem>
          <DetailItem label="Status Pembayaran">
            <OrderStatusBadge status={order.status} />
          </DetailItem>
          <DetailItem label="Total Pembayaran">
            {formatRupiah(order.total)}
          </DetailItem>
        </dl>

        <div className="mt-6">
          <h4 className="m-0 text-[14px] font-bold text-black">
            Rincian Mee Food
          </h4>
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
                {order.items.length > 0 ? (
                  order.items.map((item, index) => (
                    <tr
                      key={`${item.menuId || item.nama}-${index}`}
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
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className={`${tdClass} text-center text-black/50`}>
                      Belum ada rincian item.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-black/10 bg-black/[0.015] px-4 py-3">
            <span className="text-[13px] font-semibold text-black/50">
              Total Pembayaran
            </span>
            <span className="text-[15px] font-bold text-primary">
              {formatRupiah(order.total)}
            </span>
          </div>
        </div>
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

export default function KelolaMeeFood() {
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("Semua Status");
  const [qrTarget, setQrTarget] = useState(null);
  const [cashTarget, setCashTarget] = useState(null);
  const [cashSuccessTarget, setCashSuccessTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);
  const [cashLoading, setCashLoading] = useState(false);
  const [cashError, setCashError] = useState("");
  const pollingRef = useRef(false);

  const fetchOrders = useCallback(async () => {
    const response = await authFetch("/admin/meefood/orders");
    const data = Array.isArray(response?.data) ? response.data : [];
    return data.map(mapOrder);
  }, [authFetch]);

  const loadOrders = useCallback(async () => {
    try {
      setOrders(await fetchOrders());
      setOrdersError("");
    } catch (err) {
      setOrdersError(err?.message || "Gagal memuat pesanan Mee Food.");
    } finally {
      setLoadingOrders(false);
    }
  }, [fetchOrders]);

  useEffect(() => {
    let active = true;

    async function muatPesanan() {
      try {
        const data = await fetchOrders();
        if (!active) return;
        setOrders(data);
        setOrdersError("");
      } catch (err) {
        if (active) setOrdersError(err?.message || "Gagal memuat pesanan Mee Food.");
      } finally {
        if (active) setLoadingOrders(false);
      }
    }

    muatPesanan();

    return () => {
      active = false;
    };
  }, [fetchOrders]);

  useEffect(() => {
    const orderId = qrTarget?.midtransOrderId;
    if (!orderId || qrTarget?.paymentStatus !== "menunggu_pembayaran") {
      return undefined;
    }

    let active = true;

    async function periksaSekali() {
      if (pollingRef.current) return;
      pollingRef.current = true;

      try {
        const response = await authFetch(`/pembayaran/${orderId}/status`);
        const data = response?.data ?? response;
        if (!active) return;

        const paymentStatus = data?.paymentStatus;
        const nextStatus = statusDariPaymentStatus(paymentStatus);
        setOrders((current) =>
          current.map((order) =>
            order.midtransOrderId === orderId
              ? { ...order, paymentStatus, status: nextStatus }
              : order,
          ),
        );
        setQrTarget((current) =>
          current && current.midtransOrderId === orderId
            ? { ...current, paymentStatus, status: nextStatus }
            : current,
        );
      } catch {
        // Polling berikutnya akan mencoba lagi.
      } finally {
        pollingRef.current = false;
      }
    }

    periksaSekali();
    const interval = setInterval(periksaSekali, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [qrTarget?.midtransOrderId, qrTarget?.paymentStatus, authFetch]);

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
          order.id.toLowerCase().includes(query) ||
          order.namaPemesan.toLowerCase().includes(query) ||
          order.email.toLowerCase().includes(query) ||
          order.meja.toLowerCase().includes(query);
        const matchStatus =
          status === "Semua Status" || order.status === status;
        return matchSearch && matchStatus;
      })
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }, [orders, search, status]);

  const filtersActive = search.trim() !== "" || status !== "Semua Status";

  const resetFilters = () => {
    setSearch("");
    setStatus("Semua Status");
  };

  const handleConfirmCash = async () => {
    if (!cashTarget || cashLoading) return;
    setCashLoading(true);
    setCashError("");

    try {
      await authFetch(`/admin/meefood/orders/${cashTarget.pesananId}/confirm-cash`, {
        method: "POST",
        body: {},
      });
      setCashSuccessTarget({
        ...cashTarget,
        paymentStatus: "berhasil",
        status: "Selesai",
      });
      setCashTarget(null);
      await loadOrders();
    } catch (err) {
      setCashError(err?.message || "Gagal mengonfirmasi pembayaran.");
    } finally {
      setCashLoading(false);
    }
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
          <div className="relative w-full xl:max-w-none xl:flex-1">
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

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <FilterSelect
              value={status}
              onChange={setStatus}
              label="Filter status pesanan"
              className="w-full sm:w-44"
            >
              <option value="Semua Status">Semua Status</option>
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
              aria-label="Reset filter"
              title="Reset filter"
              className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center self-start rounded-lg border border-black/15 text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70 sm:self-auto"
            >
              <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loadingOrders ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Icon
              icon="lucide:loader-circle"
              className="h-7 w-7 animate-spin text-primary"
            />
            <p className="mt-4 text-lg font-semibold text-gray-900">
              Memuat pesanan...
            </p>
          </div>
        ) : ordersError && rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <Icon icon="lucide:alert-circle" className="h-6 w-6 text-red-500" />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Gagal memuat pesanan
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              {ordersError}
            </p>
            <button
              type="button"
              onClick={loadOrders}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="m-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
            <img
              src={meefoodKosongImage}
              alt=""
              className="h-auto w-40 max-w-full"
            />
            <p className="mt-4 text-sm font-medium text-black/60">
              {orders.length === 0
                ? "Belum ada pesanan"
                : "Pesanan tidak ditemukan"}
            </p>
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
                  <th scope="col" className={`${thClass} text-right`}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr
                    key={order.pesananId || order.id}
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
                          onClick={() => {
                            setCashError("");
                            setCashTarget(order);
                          }}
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
                          <span key={`${item.menuId || item.nama}-${index}`}>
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
                    <td className={`${tdClass} text-right`}>
                      <button
                        type="button"
                        onClick={() => setDetailTarget(order)}
                        aria-label={`Lihat detail pesanan ${order.id}`}
                        title={`Lihat detail pesanan ${order.id}`}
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
        )}
      </section>

      <QrPaymentModal
        order={qrTarget}
        open={Boolean(qrTarget)}
        onClose={() => setQrTarget(null)}
      />

      <CashPaymentDialog
        order={cashTarget}
        open={Boolean(cashTarget)}
        onConfirm={handleConfirmCash}
        onClose={() => setCashTarget(null)}
        loading={cashLoading}
        error={cashError}
      />

      <PaymentSuccessModal
        order={cashSuccessTarget}
        open={Boolean(cashSuccessTarget)}
        onClose={() => setCashSuccessTarget(null)}
      />

      <OrderDetailModal
        order={detailTarget}
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
      />
    </section>
  );
}
