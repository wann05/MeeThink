const BADGE_FALLBACK_STYLE = "bg-black/5 text-black/60";

const JENIS_TRANSAKSI_BADGE_STYLES = {
  "Booking Ruangan": "bg-primary/10 text-primary",
  "Mee Food": "bg-navy/10 text-navy",
};

const TRANSAKSI_STATUS_BADGE_STYLES = {
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Berhasil: "bg-emerald-50 text-emerald-700",
  Kadaluwarsa: "bg-red-50 text-red-600",
};

const USER_TIKET_BADGE_STYLES = {
  "Belum check-in": "bg-light-purple text-white",
  "Check-in": "bg-light-purple text-white",
  Pending: "bg-amber-50 text-amber-700",
  Berhasil: "bg-emerald-50 text-emerald-700",
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Selesai: "bg-black/5 text-black/40",
  Kadaluwarsa: "bg-red-50 text-red-600",
  Gagal: "bg-red-50 text-red-600",
  Dibatalkan: "bg-black/5 text-black/60",
};

const ADMIN_DASHBOARD_BADGE_STYLES = {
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

const ADMIN_BOOKING_BADGE_STYLES = {
  Pending: "bg-black/5 text-black/60",
  "Belum Check-in": "bg-amber-50 text-amber-700",
  "Check-in": "bg-primary/10 text-primary",
  Selesai: "bg-emerald-50 text-emerald-700",
  Kadaluwarsa: "bg-red-50 text-red-600",
};

const MENU_STATUS_BADGE_STYLES = {
  Tersedia: "bg-emerald-50 text-emerald-700",
  Habis: "bg-amber-50 text-amber-700",
  "Tidak Tersedia": "bg-red-50 text-red-600",
};

const ORDER_STATUS_BADGE_STYLES = {
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Selesai: "bg-emerald-50 text-emerald-700",
  Kadaluwarsa: "bg-red-50 text-red-600",
  Gagal: "bg-red-50 text-red-600",
  Dibatalkan: "bg-red-50 text-red-600",
};

const STATUS_STYLE_VARIANTS = {
  "user-tiket": USER_TIKET_BADGE_STYLES,
  "admin-dashboard": ADMIN_DASHBOARD_BADGE_STYLES,
  "admin-booking": ADMIN_BOOKING_BADGE_STYLES,
  transaksi: TRANSAKSI_STATUS_BADGE_STYLES,
  menu: MENU_STATUS_BADGE_STYLES,
  order: ORDER_STATUS_BADGE_STYLES,
};

const DEFAULT_BADGE_CLASS = "px-3 py-1.5 text-[11px]";

/** Komponen badge dasar dengan sudut membulat ringan (rounded-md). */
export default function Badge({
  children,
  colorClass = BADGE_FALLBACK_STYLE,
  className = DEFAULT_BADGE_CLASS,
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-md font-semibold leading-none ${className} ${colorClass}`}
    >
      {children}
    </span>
  );
}

/** Badge status tiket/transaksi sesuai varian halaman. */
export function StatusBadge({
  status,
  variant = "user-tiket",
  className = DEFAULT_BADGE_CLASS,
}) {
  const styles = STATUS_STYLE_VARIANTS[variant] ?? USER_TIKET_BADGE_STYLES;
  return (
    <Badge
      colorClass={styles[status] ?? BADGE_FALLBACK_STYLE}
      className={className}
    >
      {status}
    </Badge>
  );
}

/** Badge jenis transaksi ("Booking Ruangan" / "Mee Food"). */
export function JenisBadge({
  jenis,
  className = DEFAULT_BADGE_CLASS,
}) {
  return (
    <Badge
      colorClass={JENIS_TRANSAKSI_BADGE_STYLES[jenis] ?? BADGE_FALLBACK_STYLE}
      className={className}
    >
      {jenis}
    </Badge>
  );
}

/** Badge status tiket pada halaman Kelola Booking admin. */
export function TicketStatusBadge({
  status,
  className = DEFAULT_BADGE_CLASS,
}) {
  return (
    <StatusBadge
      status={status}
      variant="admin-booking"
      className={className}
    />
  );
}

/** Badge ketersediaan menu Mee Food. */
export function MenuStatusBadge({
  status,
  className = DEFAULT_BADGE_CLASS,
}) {
  return (
    <StatusBadge status={status} variant="menu" className={className} />
  );
}

/** Badge status pesanan Mee Food. */
export function OrderStatusBadge({
  status,
  className = DEFAULT_BADGE_CLASS,
}) {
  return (
    <StatusBadge status={status} variant="order" className={className} />
  );
}
