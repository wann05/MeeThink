import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import {
  urlGambarDrive,
  urlGambarLangsungDrive,
} from "../../../utils/urlGambar.js";

export const fieldClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black placeholder:font-normal placeholder:text-black/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";

export const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
export const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";

const MENU_BADGE_STYLES = {
  Tersedia: "bg-emerald-50 text-emerald-700",
  Habis: "bg-amber-50 text-amber-700",
  "Tidak Tersedia": "bg-red-50 text-red-600",
};

const ORDER_BADGE_STYLES = {
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Selesai: "bg-emerald-50 text-emerald-700",
};

const MENU_PLACEHOLDER_ICONS = {
  Makanan: "lucide:utensils",
  Minuman: "lucide:cup-soda",
};

export function MenuStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        MENU_BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

export function OrderStatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        ORDER_BADGE_STYLES[status] ?? "bg-black/5 text-black/60"
      }`}
    >
      {status}
    </span>
  );
}

export function MenuImage({ menu, className = "h-10 w-10 rounded-lg" }) {
  const sumberFoto = menu.foto ? urlGambarDrive(menu.foto) : "";
  const [srcFoto, setSrcFoto] = useState(sumberFoto);
  const [gagalFoto, setGagalFoto] = useState(false);
  const [sumberSebelumnya, setSumberSebelumnya] = useState(sumberFoto);

  if (sumberFoto !== sumberSebelumnya) {
    setSumberSebelumnya(sumberFoto);
    setSrcFoto(sumberFoto);
    setGagalFoto(false);
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-black/10 bg-black/[0.02] text-black/30 ${className}`}
    >
      {srcFoto && !gagalFoto ? (
        <img
          src={srcFoto}
          alt={menu.nama}
          loading="lazy"
          onError={() => {
            const langsung = urlGambarLangsungDrive(srcFoto);
            if (langsung !== srcFoto) {
              setSrcFoto(langsung);
            } else {
              setGagalFoto(true);
            }
          }}
          className="h-full w-full object-cover"
        />
      ) : (
        <Icon
          icon={MENU_PLACEHOLDER_ICONS[menu.kategori] ?? "lucide:utensils"}
          aria-hidden="true"
          className="h-1/2 w-1/2"
        />
      )}
    </div>
  );
}

export function FilterSelect({
  value,
  onChange,
  label,
  children,
  className = "",
}) {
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

export function AdminModal({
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

const QR_SIZE = 21;

function hashValue(value) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function finderFill(y, x) {
  let localY = y;
  let localX = x;

  if (y < 7 && x >= QR_SIZE - 7) localX = x - (QR_SIZE - 7);
  if (y >= QR_SIZE - 7 && x < 7) localY = y - (QR_SIZE - 7);

  const border =
    localY === 0 || localY === 6 || localX === 0 || localX === 6;
  const center =
    localY >= 2 && localY <= 4 && localX >= 2 && localX <= 4;
  return border || center;
}

function inFinder(y, x) {
  return (
    (y < 7 && x < 7) ||
    (y < 7 && x >= QR_SIZE - 7) ||
    (y >= QR_SIZE - 7 && x < 7)
  );
}

export function DummyQrCode({ value, className = "h-full w-full" }) {
  const cells = useMemo(() => {
    const random = seededRandom(hashValue(value));
    const result = [];
    for (let y = 0; y < QR_SIZE; y += 1) {
      for (let x = 0; x < QR_SIZE; x += 1) {
        const filled = inFinder(y, x) ? finderFill(y, x) : random() > 0.5;
        if (filled) result.push([x, y]);
      }
    }
    return result;
  }, [value]);

  return (
    <svg
      viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR Code dummy ${value}`}
    >
      <rect width={QR_SIZE} height={QR_SIZE} fill="#ffffff" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#1F1F2E" />
      ))}
    </svg>
  );
}
