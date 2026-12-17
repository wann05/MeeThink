import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import QRCode from "react-qr-code";
import { useAuth } from "../../context/authContext.js";
import {
  calculateOrderTotal,
  formatRupiah,
  STATUS_PESANAN_OPTIONS,
} from "../../data/meeFood.js";
import {
  AdminModal,
  fieldClass,
  FilterSelect,
  MenuImage,
  OrderStatusBadge,
  tdClass,
  thClass,
} from "../../components/admin/meeFood/ui.jsx";
import tiketGagalImage from "../../assets/img/tiket-gagal.png";
import paymentSuccessImage from "../../assets/img/payment-success.png";
import paymentFailedImage from "../../assets/img/payment-failed.png";
import meefoodKosongImage from "../../assets/img/meefood-kosong.png";
import {
  usePopupTransition,
  useRetainedValue,
} from "../../utils/usePopupTransition.js";
import Badge, { StatusBadge } from "../../components/Badges.jsx";

const MONTH_NAMES_ID = [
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

const METODE_PEMBAYARAN = [
  {
    id: "QRIS",
    label: "QRIS",
    description: "Scan QRIS menggunakan aplikasi pembayaran",
    icon: "lucide:qr-code",
  },
  {
    id: "Bayar di Kasir",
    label: "Bayar di Kasir",
    description: "Lakukan pembayaran langsung di kasir",
    icon: "lucide:store",
  },
];

function formatTanggal(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  const day = String(date.getDate()).padStart(2, "0");
  return `${day} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;
}

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function mapTicket(row) {
  const ticketStatus = row?.ticketStatus || row?.status || "";
  return {
    id: String(row?.id ?? ""),
    room: row?.roomName || row?.jenisName || "Ruangan",
    desk: row?.nomorUnit || "-",
    status: ticketStatus === "check_in" ? "Check-in" : "Belum check-in",
    date: formatTanggal(row?.startAt),
    qrToken: row?.qrToken || "",
    ticketStatus,
    paymentStatus: row?.paymentStatus || null,
  };
}

// Tiket yang sudah dibayar dan belum kedaluwarsa boleh dipakai pesan
// Mee Food, baik yang sudah check-in maupun yang belum check-in.
function isTiketAktifMeeFood(row, now = new Date()) {
  const ticketStatus = row?.ticketStatus || row?.status || "";
  if (ticketStatus !== "check_in" && ticketStatus !== "belum_check_in") {
    return false;
  }
  if (row?.paymentStatus !== "berhasil") return false;
  const endAt = toDate(row?.endAt);
  return !endAt || now < endAt;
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

function QrCode({ value }) {
  if (value) {
    return (
      <QRCode
        value={value}
        size={60}
        style={{ width: "100%", height: "100%" }}
      />
    );
  }

  return (
    <Icon
      icon="carbon:qr-code"
      aria-hidden="true"
      className="h-full w-full text-black"
    />
  );
}

function MenuOptionCard({ menu, jumlah, onSelect, onDecrease, onIncrease }) {
  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      aria-label={`Pilih ${menu.nama}`}
     className={`cursor-pointer rounded-xl border bg-white p-2.5 transition-colors ${
        jumlah > 0
          ? "border-primary/40 bg-primary/[0.02]"
          : "border-black/10 hover:border-primary/30"
      }`}
    >
      <MenuImage menu={menu}className="h-24 w-full rounded-lg" />
      <div className="mt-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 truncate text-[12px] font-semibold text-black">
            {menu.nama}
          </p>
          <p className="m-0 mt-0.5 text-[10px] font-semibold text-primary">
            {formatRupiah(menu.harga)}
          </p>
        </div>
        {jumlah > 0 && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onDecrease();
              }}
              aria-label={`Kurangi ${menu.nama}`}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-black/15 text-black/60 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:minus" className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-[12px] font-bold text-black">
              {jumlah}
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onIncrease();
              }}
              aria-label={`Tambah ${menu.nama}`}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-black/15 text-black/60 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:plus" className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
      {jumlah === 0 && (
        <p className="m-0 mt-1 text-[10px] font-medium text-black/40">
          Tekan untuk memilih
        </p>
      )}
    </div>
  );
}

function PaymentModal({ order: orderInput, open = true, onClose, onFinish }) {
  const order = useRetainedValue(orderInput);
  const { mounted, visible } = usePopupTransition(open);
  const paid = order?.paymentStatus === "berhasil";
  const isQris = order?.metodePembayaran === "QRIS";
  const sisaWaktu = useSisaWaktuBayar(order?.expiresAt, isQris && !paid);
  const kedaluwarsa =
    !paid &&
    (order?.paymentStatus === "kadaluwarsa" ||
      (isQris && sisaWaktu !== null && sisaWaktu <= 0));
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
              onClick={onFinish}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    );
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
      title={
        paid
          ? "Pembayaran Berhasil"
          : kedaluwarsa
            ? "Pesanan Kadaluwarsa"
            : isQris
              ? "QR Pembayaran"
              : "Bayar di Kasir"
      }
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
          ) : isQris && order.qrUrl ? (
            <img
              src={order.qrUrl}
              alt="Kode QR pembayaran"
              className="h-full w-full object-contain"
            />
          ) : isQris && order.qrString ? (
            <QRCode value={order.qrString} size={180} style={{ width: "100%", height: "100%" }} />
          ) : isQris ? (
            <Icon icon="lucide:qr-code" className="h-16 w-16 text-black/30" />
          ) : (
            <Icon icon="lucide:banknote" className="h-16 w-16 text-black/30" />
          )}
        </div>
        <p className="m-0 mt-4 text-center text-[12px] font-semibold text-black">
          {order.id}
        </p>
        <p className="m-0 mt-1 text-center text-[12px] font-medium text-black/50">
          {order.namaPemesan} • {formatRupiah(order.total)}
        </p>
        <p className="m-0 mt-2 text-center text-[10px] font-medium text-black/40">
          {paid
            ? "Pembayaran sudah berhasil."
            : kedaluwarsa
              ? "Batas waktu pembayaran sudah lewat. Pesanan ini kedaluwarsa, silakan pesan kembali."
              : isQris
                ? `Pindai QR ini dengan aplikasi pembayaran. Status akan terkonfirmasi otomatis.${sisaWaktu !== null ? ` Selesaikan dalam ${formatSisaWaktu(sisaWaktu)}.` : ""}`
                : "Silakan bayar di kasir. Status akan berubah setelah pembayaran dikonfirmasi kasir."}
        </p>
        {qrLink && !paid && !kedaluwarsa && isQris && (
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
        {paid ? (
          <button
            type="button"
            onClick={onFinish}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
          >
            Selesai
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/25 hover:text-black"
          >
            Tutup
          </button>
        )}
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

export default function MeeFood() {
  const { user, loading: authLoading, authFetch } = useAuth();
  const [menus, setMenus] = useState([]);

  useEffect(() => {
    let active = true;

    async function muatMenu() {
      try {
        const response = await authFetch("/menu");
        const data = Array.isArray(response?.data) ? response.data : [];
        if (!active) return;
        setMenus(
          data.map((menu) => ({
            id: String(menu?.id ?? ""),
            nama: menu?.name || "-",
            kategori: menu?.category === "minuman" ? "Minuman" : "Makanan",
            harga: Number(menu?.price) || 0,
            foto: menu?.photo_url || "",
          })),
        );
      } catch {
        if (active) setMenus([]);
      }
    }

    muatMenu();

    return () => {
      active = false;
    };
  }, [authFetch]);

  const [page, setPage] = useState("tiket"); // "tiket" | "menu"
  const [tickets, setTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [ticketsError, setTicketsError] = useState("");
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [searchOrders, setSearchOrders] = useState("");
  const [statusOrders, setStatusOrders] = useState("Semua Status");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [cart, setCart] = useState({});
  const [metodePembayaran, setMetodePembayaran] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);
  const pollingRef = useRef(false);

  const fetchTickets = useCallback(async () => {
    const response = await authFetch("/reservasi");
    const data = Array.isArray(response?.data) ? response.data : [];
    const now = new Date();
    return data.filter((row) => isTiketAktifMeeFood(row, now)).map(mapTicket);
  }, [authFetch]);

  const fetchOrders = useCallback(async () => {
    const response = await authFetch("/meefood/orders");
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
    if (authLoading) return undefined;

    let active = true;

    async function muatData() {
      if (!user) {
        setLoadingTickets(false);
        setLoadingOrders(false);
        return;
      }

      try {
        const [ticketData, orderData] = await Promise.all([
          fetchTickets(),
          fetchOrders(),
        ]);
        if (!active) return;
        setTickets(ticketData);
        setOrders(orderData);
        setTicketsError("");
        setOrdersError("");
      } catch (err) {
        if (active) {
          setTicketsError(err?.message || "Gagal memuat tiket aktif.");
          setOrdersError(err?.message || "Gagal memuat pesanan Mee Food.");
        }
      } finally {
        if (active) {
          setLoadingTickets(false);
          setLoadingOrders(false);
        }
      }
    }

    muatData();

    return () => {
      active = false;
    };
  }, [user, authLoading, fetchTickets, fetchOrders]);

  useEffect(() => {
    const orderId = paymentOrder?.midtransOrderId;
    if (
      !orderId ||
      paymentOrder?.metodePembayaran !== "QRIS" ||
      paymentOrder?.paymentStatus !== "menunggu_pembayaran"
    ) {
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
        setPaymentOrder((current) =>
          current && current.midtransOrderId === orderId
            ? { ...current, paymentStatus, status: nextStatus }
            : current,
        );
        setOrders((current) =>
          current.map((order) =>
            order.midtransOrderId === orderId
              ? { ...order, paymentStatus, status: nextStatus }
              : order,
          ),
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
  }, [
    paymentOrder?.midtransOrderId,
    paymentOrder?.paymentStatus,
    paymentOrder?.metodePembayaran,
    authFetch,
  ]);

  const clearError = (field) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const increase = (menuId) => {
    setCart((current) => ({
      ...current,
      [menuId]: (current[menuId] ?? 0) + 1,
    }));
    clearError("items");
  };

  const decrease = (menuId) => {
    setCart((current) => {
      const next = { ...current };
      const value = (next[menuId] ?? 0) - 1;
      if (value <= 0) delete next[menuId];
      else next[menuId] = value;
      return next;
    });
  };

  const selectMenu = (menuId) => {
    setCart((current) => {
      if (current[menuId]) return current;
      return { ...current, [menuId]: 1 };
    });
    clearError("items");
  };

  const selectedItems = menus
    .filter((menu) => (cart[menu.id] ?? 0) > 0)
    .map((menu) => ({
      menuId: menu.id,
      nama: menu.nama,
      harga: menu.harga,
      jumlah: cart[menu.id],
    }));
  const subtotal = calculateOrderTotal(selectedItems);

  const handleSelectTicket = (ticket) => {
    setSelectedTicket(ticket);
    setCart({});
    setErrors({});
    setPage("menu");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {};
    if (selectedItems.length === 0) {
      nextErrors.items = "Minimal satu menu harus dipilih.";
    }
    if (!metodePembayaran) {
      nextErrors.metode = "Metode pembayaran wajib dipilih.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);

    try {
      const response = await authFetch("/meefood/orders", {
        method: "POST",
        body: {
          bookingId: selectedTicket.id,
          metodePembayaran,
          items: selectedItems.map((item) => ({
            menuId: item.menuId,
            jumlah: item.jumlah,
          })),
        },
      });
      const created = mapOrder(response?.data ?? response);
      setPaymentOrder(created);
      await loadOrders();
    } catch (err) {
      setErrors({ submit: err?.message || "Gagal membuat pesanan." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishPayment = () => {
    setPaymentOrder(null);
    setCart({});
    setSelectedTicket(null);
    setPage("tiket");
    loadOrders();
  };

  const filteredOrders = useMemo(() => {
    const query = searchOrders.trim().toLowerCase();
    return orders.filter((order) => {
      const matchSearch =
        !query ||
        order.id.toLowerCase().includes(query) ||
        order.namaPemesan.toLowerCase().includes(query) ||
        order.meja.toLowerCase().includes(query);
      const matchStatus =
        statusOrders === "Semua Status" || order.status === statusOrders;
      return matchSearch && matchStatus;
    });
  }, [orders, searchOrders, statusOrders]);

  const ordersFiltersActive =
    searchOrders.trim() !== "" || statusOrders !== "Semua Status";

  const resetOrderFilters = () => {
    setSearchOrders("");
    setStatusOrders("Semua Status");
  };

  const renderMenuSection = (title, kategori) => {
    const options = menus.filter((menu) => menu.kategori === kategori);
    return (
      <section className="mt-6">
        <div className="mb-3 flex items-center gap-2">
          <h3 className="m-0 text-base font-bold text-black">{title}</h3>
          <Badge
            colorClass="bg-black/[0.04] text-black/50"
            className="px-2 py-0.5 text-[10px]"
          >
            {options.length} menu
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {options.map((menu) => (
            <MenuOptionCard
              key={menu.id}
              menu={menu}
              jumlah={cart[menu.id] ?? 0}
              onSelect={() => selectMenu(menu.id)}
              onDecrease={() => decrease(menu.id)}
              onIncrease={() => increase(menu.id)}
            />
          ))}
        </div>
      </section>
    );
  };

  return (
    <section className="w-full font-sans text-black">
        {page === "tiket" ? (
          <>
            <div className="mb-8">
              <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
                Nikmati Hidangan Favoritmu
              </h2>
              <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
                Pilih tiket aktif di bawah ini untuk melakukan pemesanan makanan
                dan minuman
              </p>
            </div>

            {loadingTickets ? (
              <p className="mt-[30px] text-sm font-medium text-black/50">
                Memuat tiket aktif...
              </p>
            ) : ticketsError ? (
              <p className="mt-[30px] text-sm font-medium text-red-600">
                {ticketsError}
              </p>
            ) : tickets.length === 0 ? (
              <div className="mt-[30px] flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
                <img
                  src={tiketGagalImage}
                  alt=""
                  className="h-auto w-40 max-w-full"
                />
                <p className="mt-4 text-sm font-medium text-black/60">
                  Kamu belum punya tiket aktif
                </p>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-[30px] sm:gap-5 md:grid-cols-2">
                {tickets.map((ticket) => (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => handleSelectTicket(ticket)}
                    className="flex w-full cursor-pointer items-stretch gap-3 rounded-xl border border-black/10 bg-white px-3.5 py-3 text-left transition-colors hover:border-primary/30 sm:gap-4 sm:px-5 sm:py-4"
                  >
                    <div className="flex w-14 shrink-0 items-center justify-center sm:w-16">
                      <div className="h-12 w-12 sm:h-[60px] sm:w-[60px]">
                        <QrCode value={ticket.qrToken} />
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2 sm:gap-3">
                        <div className="min-w-0">
                          <h3 className="m-0 text-[14px] font-semibold leading-[1.3] text-black sm:text-[15px] xl:text-[17px]">
                            {ticket.room}
                          </h3>
                          <p className="mt-0.5 text-[12px] font-medium leading-[1.4] text-black/40 sm:mt-1 sm:text-[13px] xl:text-[14px]">
                            {ticket.desk}
                          </p>
                        </div>

                        <StatusBadge
                          status={ticket.status}
                          className="px-3 py-1.5 text-[11px] sm:px-4 sm:py-2 sm:text-[12px]"
                        />
                      </div>

                      <p className="mt-5 text-right text-[11px] font-medium leading-[1.4] text-black/40 sm:mt-8 sm:text-[12px]">
                        {ticket.date}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <section className="mt-10">
              <h2 className="text-[20px] font-semibold leading-[28px] text-[#18181B]">
                Pesanan Mee Food
              </h2>
              <p className="mt-1 text-[12px] font-medium text-black/50">
                Daftar pesanan Mee Food milikmu di meeThink
              </p>

              <div className="mt-4 overflow-hidden rounded-xl border border-black/10 bg-white">
                <div className="flex flex-col gap-3 border-b border-black/10 p-5 xl:flex-row xl:items-center xl:justify-between">
                  <div className="relative w-full xl:max-w-none xl:flex-1">
                    <Icon
                      icon="lucide:search"
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
                    />
                    <input
                      type="text"
                      value={searchOrders}
                      onChange={(event) => setSearchOrders(event.target.value)}
                      placeholder="Cari nama pemesan atau nomor meja..."
                      aria-label="Cari nama pemesan atau nomor meja"
                      className={`${fieldClass} pl-9`}
                    />
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <FilterSelect
                      value={statusOrders}
                      onChange={setStatusOrders}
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
                      onClick={resetOrderFilters}
                      disabled={!ordersFiltersActive}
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
                      className="h-6 w-6 animate-spin text-primary"
                    />
                    <p className="mt-4 text-lg font-semibold text-gray-900">
                      Memuat pesanan...
                    </p>
                  </div>
                ) : ordersError && filteredOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
                      <Icon icon="lucide:alert-circle" className="h-6 w-6 text-red-500" />
                    </div>
                    <p className="mt-4 text-[15px] font-semibold text-black">
                      Gagal memuat pesanan
                    </p>
                    <p className="mt-1 text-[12px] font-medium text-black/50">
                      {ordersError}
                    </p>
                    <button
                      type="button"
                      onClick={loadOrders}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[12px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
                    >
                      <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
                      Coba Lagi
                    </button>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="m-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-black/10 bg-white px-6 py-10 text-center">
                    <img
                      src={meefoodKosongImage}
                      alt=""
                      className="h-auto w-40 max-w-full"
                    />
                    <p className="mt-4 text-sm font-medium text-black/60">
                      {orders.length === 0
                        ? "Kamu belum punya pesanan"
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
                        {filteredOrders.map((order) => (
                          <tr
                            key={order.pesananId || order.id}
                            className="border-b border-black/10 last:border-0"
                          >
                            <td className={tdClass}>
                              <button
                                type="button"
                                onClick={() => setPaymentOrder(order)}
                                aria-label={`Lihat pembayaran ${order.id}`}
                                title={`Lihat pembayaran ${order.id}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                              >
                                <Icon
                                  icon={
                                    order.metodePembayaran === "QRIS"
                                      ? "lucide:qr-code"
                                      : "lucide:banknote"
                                  }
                                  className="h-4 w-4"
                                />
                              </button>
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
                                onClick={() => setDetailOrder(order)}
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
              </div>
            </section>
          </>
        ) : (
          <section className="w-full font-sans text-black">
            <div className="mb-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPage("tiket")}
                  aria-label="Kembali ke tiket aktif"
                  title="Kembali"
                  className="group inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-all hover:bg-black/5 active:scale-95 active:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
                >
                  <Icon
                    icon="famicons:chevron-back"
                    className="h-6 w-6 transition-transform group-hover:-translate-x-0.5"
                  />
                </button>
                <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
                  Pilih Menu
                </h2>
              </div>
              <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
                Pilih makanan dan minuman untuk tiket {selectedTicket?.room}{" "}
                {selectedTicket?.desk}
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {renderMenuSection("Makanan", "Makanan")}
              {renderMenuSection("Minuman", "Minuman")}

              <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="flex flex-col rounded-xl border border-black/10 bg-white">
                  <div className="flex-1 px-5 py-5 sm:px-6">
                    <h3 className="m-0 text-[15px] font-bold text-black">
                      Ringkasan Pesanan
                    </h3>
                    {selectedItems.length === 0 ? (
                      <p className="mt-4 text-[12px] font-medium text-black/40">
                        Belum ada menu dipilih.
                      </p>
                    ) : (
                      <div className="mt-4 flex flex-col gap-3">
                        {selectedItems.map((item) => (
                          <div
                            key={item.menuId}
                            className="flex items-start justify-between gap-3 border-b border-black/10 pb-3 last:border-0 last:pb-0"
                          >
                            <div>
                              <p className="m-0 text-[12px] font-semibold text-black">
                                {item.nama}
                              </p>
                              <p className="m-0 mt-0.5 text-[12px] font-medium text-black/50">
                                {item.jumlah} x {formatRupiah(item.harga)}
                              </p>
                            </div>
                            <p className="m-0 whitespace-nowrap text-[12px] font-semibold text-black">
                              {formatRupiah(item.harga * item.jumlah)}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                    {errors.items && (
                      <p className="mt-3 text-[12px] font-medium text-red-600">
                        {errors.items}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-black/10 px-5 py-4 sm:px-6">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[12px] font-semibold text-black/60">
                        Subtotal
                      </span>
                      <span className="text-[17px] font-bold text-primary">
                        {formatRupiah(subtotal)}
                      </span>
                    </div>
                    {errors.submit && (
                      <p className="mt-3 text-[12px] font-medium text-red-600">
                        {errors.submit}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? "Memproses..." : "Pesan Sekarang"}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-black/10 bg-white px-5 py-5 sm:px-6">
                  <h3 className="m-0 text-[15px] font-bold text-black">
                    Metode Pembayaran
                  </h3>
                  <p className="mt-1 text-[12px] font-medium text-black/50">
                    Pilih salah satu metode pembayaran.
                  </p>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    {METODE_PEMBAYARAN.map((method) => {
                      const active = metodePembayaran === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => {
                            setMetodePembayaran(method.id);
                            clearError("metode");
                          }}
                          aria-pressed={active}
                          className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${
                            active
                              ? "border-primary bg-primary/5 text-primary"
                              : "border-black/10 bg-white text-black/70 hover:border-primary/30"
                          }`}
                        >
                          <span
                            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                              active ? "bg-primary/10" : "bg-black/[0.03]"
                            }`}
                          >
                            <Icon icon={method.icon} className="h-5 w-5" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[12px] font-bold">
                              {method.label}
                            </span>
                            <span className="mt-0.5 block text-[10px] font-medium leading-[1.5] text-black/50">
                              {method.description}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.metode && (
                    <p className="mt-3 text-[12px] font-medium text-red-600">
                      {errors.metode}
                    </p>
                  )}
                </div>
              </div>
            </form>
          </section>
        )}

      <PaymentModal
        order={paymentOrder}
        open={Boolean(paymentOrder)}
        onClose={() => setPaymentOrder(null)}
        onFinish={handleFinishPayment}
      />

      <OrderDetailModal
        order={detailOrder}
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
      />
    </section>
  );
}
