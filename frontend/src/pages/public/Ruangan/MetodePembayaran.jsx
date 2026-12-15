import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { Icon } from "@iconify/react";
import Header from "../../../components/cummon/Header.jsx";
import Footer from "../../../components/cummon/Footer.jsx";
import { useAuth } from "../../../context/authContext.js";
import { formatPrice } from "../../../data/rooms.js";
import paymentSuccessImage from "../../../assets/img/payment-success.png";
import paymentFailedImage from "../../../assets/img/payment-failed.png";
import {
  usePopupTransition,
  useRetainedValue,
} from "../../../utils/usePopupTransition.js";

// ============================================================
// Halaman Metode Pembayaran — MeeThink
// Langkah 3 dari alur booking ruangan.
//
// Alur tampilan:
//  1. Awal      -> hanya kartu Transfer Bank (4 bank) + "Lebih banyak"
//  2. Lebih banyak -> muncul E-Wallet & Qris
//  3. Pilih metode -> muncul timer + Instruksi Pembayaran
//                     yang isinya menyesuaikan metode yang dipilih
//
// LOGO: taruh file gambar di folder `public/payment/` dengan nama
// sesuai properti `logo` di bawah (bca.png, bri.png, dst).
// Selama file belum ada, otomatis tampil wordmark teks sementara.
// ============================================================

/* ---------------- Data dummy ---------------- */

const BANKS = [
  {
    id: "bca",
    channel: "bca",
    type: "bank",
    name: "BCA Virtual Account",
    shortName: "BCA",
    logo: "/images/logo-bca.png",
    mark: "BCA",
    color: "#0A5BA9",
    markClass: "text-[15px] font-extrabold italic tracking-tight",
  },
  {
    id: "bri",
    channel: "bri",
    type: "bank",
    name: "BRI Virtual Account",
    shortName: "BRI",
    logo: "/images/logo-bri.png",
    mark: "BRI",
    color: "#00529C",
    markClass: "text-[15px] font-extrabold tracking-tight",
  },
  {
    id: "bni",
    channel: "bni",
    type: "bank",
    name: "BNI Virtual Account",
    shortName: "BNI",
    logo: "/images/logo-bni.png",
    mark: "BNI",
    color: "#00697C",
    markClass: "text-[15px] font-bold",
  },
  {
    id: "mandiri",
    channel: "mandiri",
    type: "bank",
    name: "Mandiri Virtual Account",
    shortName: "Mandiri",
    logo: "/images/logo-mandiri.png",
    mark: "mandiri",
    color: "#003D79",
    markClass: "text-[11px] font-bold italic",
  },
];

const EWALLETS = [
  {
    id: "dana",
    channel: "dana",
    type: "ewallet",
    name: "DANA",
    shortName: "DANA",
    logo: "/images/logo-dana.png",
    mark: "DANA",
    color: "#108EE9",
    markClass: "text-[11px] font-extrabold tracking-[0.12em]",
  },
  {
    id: "gopay",
    channel: "gopay",
    type: "ewallet",
    name: "GoPay",
    shortName: "GoPay",
    logo: "/images/logo-gopay.png",
    mark: "gopay",
    color: "#00AED6",
    markClass: "text-[12px] font-bold",
  },
  {
    id: "shopeepay",
    channel: "shopeepay",
    type: "ewallet",
    name: "ShopeePay",
    shortName: "ShopeePay",
    logo: "/images/logo-shopeepay.png",
    mark: "ShopeePay",
    color: "#EE4D2D",
    markClass: "text-[10px] font-bold",
  },
];

const QRIS = [
  {
    id: "qris",
    channel: "qris",
    type: "qris",
    name: "Qris",
    shortName: "QRIS",
    logo: "/images/logo-qris.png",
    mark: "QRIS",
    color: "#111111",
    markClass: "text-[13px] font-black tracking-tight",
  },
];

const PAYMENT_METHODS = [...BANKS, ...EWALLETS, ...QRIS];

const STEPS = ["Detail Pesanan", "Tinjauan", "Pilih Metode Bayar"];

function formatCurrency(value) {
  return `IDR ${formatPrice(Number(value) || 0)}`;
}

function toDateInputValue(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toHourInputValue(value) {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${String(date.getHours()).padStart(2, "0")}:00`;
}

function labelStatusPembayaran(status) {
  const labels = {
    menunggu_pembayaran: "Menunggu Pembayaran",
    berhasil: "Berhasil",
    gagal: "Gagal",
    dibatalkan: "Dibatalkan",
    kadaluwarsa: "Kedaluwarsa",
  };
  return labels[String(status ?? "")] || status || "-";
}

/* Instruksi menyesuaikan metode dan respons pembayaran dari Midtrans */
function getInstructions(method, paymentInfo) {
  const paymentNumber =
    paymentInfo?.vaNumber || paymentInfo?.paymentCode || "";

  if (method.type === "bank") {
    return [
      {
        id: "mbanking",
        title: "Transfer Melalui mBanking",
        steps: [
          "Buka aplikasi mBanking dan pilih menu transfer Virtual Account.",
          `Pilih ${method.name} sebagai tujuan transfer.`,
          paymentNumber
            ? `Masukkan nomor Virtual Account ${paymentNumber}.`
            : "Masukkan nomor Virtual Account yang tampil di halaman ini.",
          "Periksa nominal pembayaran, lalu masukkan PIN mBanking.",
          "Simpan bukti pembayaran sebagai referensi.",
        ],
      },
      {
        id: "ibanking",
        title: "Transfer Melalui iBanking",
        steps: [
          "Login ke layanan Internet Banking.",
          `Pilih menu Transaksi, lalu Transfer ke ${method.name}.`,
          "Masukkan nomor Virtual Account dan nominal pembayaran.",
          "Ikuti instruksi selanjutnya dan masukkan mToken.",
          "Simpan bukti transaksi yang muncul di layar.",
        ],
      },
      {
        id: "atm",
        title: "Transfer Melalui ATM",
        steps: [
          "Masukkan kartu ATM dan PIN kamu.",
          "Pilih Transaksi Lainnya, lalu Transfer.",
          `Pilih tujuan transfer ke ${method.name}.`,
          paymentNumber
            ? `Masukkan nomor Virtual Account ${paymentNumber}.`
            : "Masukkan nomor Virtual Account yang tampil di halaman ini.",
          "Konfirmasi nominal dan selesaikan pembayaran.",
        ],
      },
    ];
  }

  if (method.type === "ewallet") {
    return [
      {
        id: "app",
        title: `Bayar Melalui Aplikasi ${method.shortName}`,
        steps: [
          paymentInfo?.deeplink || paymentInfo?.redirectUrl
            ? `Ketuk tombol pembayaran untuk membuka aplikasi ${method.shortName}.`
            : `Buka aplikasi ${method.shortName} dan pilih menu Bayar / Transfer.`,
          "Periksa nominal pembayaran.",
          `Konfirmasi dengan PIN ${method.shortName} kamu.`,
          "Simpan bukti pembayaran sebagai referensi.",
        ],
      },
    ];
  }

  return [
    {
      id: "scan",
      title: "Bayar Dengan Scan QRIS",
      steps: [
        "Buka aplikasi mBanking atau e-wallet yang mendukung QRIS.",
        "Pilih menu Scan / Bayar.",
        "Arahkan kamera ke kode QR pada halaman ini.",
        "Periksa nominal pembayaran, lalu konfirmasi.",
        "Simpan bukti pembayaran sebagai referensi.",
      ],
    },
  ];
}

/* ---------------- Helper ---------------- */

function formatCountdown(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds].map((value) =>
    String(value).padStart(2, "0"),
  );
}

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);

  return Promise.resolve();
}

/* ---------------- Bagian halaman ---------------- */

function Breadcrumb({ roomName }) {
  return (
    <nav aria-label="Breadcrumb" className="text-base text-black">
      <Link
        to="/ruangan"
        className="transition-colors hover:text-[#5B3FD9] focus:outline-none focus-visible:text-[#5B3FD9]"
      >
        Ruangan
      </Link>
      <span className="mx-1 text-black">/</span>
      <span>{roomName || "Ruangan"}</span>
      <span className="mx-1 text-black">/</span>
      <span className="text-black">Booking</span>
    </nav>
  );
}

function Stepper() {
  const lastIndex = STEPS.length - 1;

  return (
    <ol className="mx-auto flex w-full max-w-[400px] items-start pb-10 sm:pb-9">
      {STEPS.map((label, index) => {
        const isActive = index === lastIndex;
        const isLast = index === lastIndex;

        return (
          <li
            key={label}
            className={`flex items-start ${isLast ? "" : "flex-1"}`}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center sm:h-[41px] sm:w-[41px]">
              <span
                className={`flex h-full w-full items-center justify-center rounded-full border text-sm font-bold sm:text-base ${
                  isActive
                    ? "border-[#5B3FD9] bg-[#5B3FD9] text-white"
                    : "border-gray-300 bg-white text-gray-400"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`absolute left-1/2 top-full mt-2 w-16 -translate-x-1/2 text-center text-[10px] leading-[1.25] sm:mt-2.5 sm:w-auto sm:whitespace-nowrap sm:text-base sm:leading-normal ${
                  isActive ? "font-medium text-black" : "text-gray-400"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <div className="mx-1.5 mt-4 h-px flex-1 bg-gray-300 sm:mx-4 sm:mt-5" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function CountdownTimer({ expiresAt, onExpire }) {
  const hitungSisa = () => {
    if (!expiresAt) return 0;
    return Math.max(
      0,
      Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000),
    );
  };
  const [secondsLeft, setSecondsLeft] = useState(hitungSisa);

  useEffect(() => {
    const interval = setInterval(() => {
      const sisa = hitungSisa();
      setSecondsLeft(sisa);
      if (sisa <= 0) onExpire?.();
    }, 1000);

    return () => clearInterval(interval);
    // hitungSisa dibaca dari expiresAt lewat key pada parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt, onExpire]);

  const boxes = formatCountdown(secondsLeft);

  return (
    <div className="mt-10 flex min-h-[48px] items-center justify-between gap-4 rounded-[10px] border border-[#DCDCDC] bg-white px-5 py-2.5">
      <p className="m-0 text-[14px] text-[#111111] sm:text-[16px]">
        Selesaikan pembayaran sebelum
      </p>

      <div
        className="flex shrink-0 items-center"
        role="timer"
        aria-label={`Sisa waktu ${boxes[1]} menit ${boxes[2]} detik`}
      >
        {boxes.map((value, index) => (
          <div key={index} className="flex items-center">
            <span className="flex h-[26px] w-[34px] items-center justify-center rounded-[6px] bg-[#5B3FD9] text-[15px] font-medium tabular-nums text-white">
              {value}
            </span>
            {index < boxes.length - 1 && (
              <span className="mx-1 text-[15px] leading-none text-[#333333]">
                :
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* Kotak logo. Pakai gambar dari `item.logo`; kalau file belum ada -> wordmark teks. */
function LogoBadge({ item, variant = "option" }) {
  const [failed, setFailed] = useState(false);

  const box =
    variant === "option"
      ? "h-8 w-[60px] rounded-[6px] bg-white"
      : "h-8 w-[60px] rounded-[6px] border border-[#DCDCDC] bg-white";

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden ${box}`}
    >
      {item.logo && !failed ? (
        <img
          src={item.logo}
          alt=""
          onError={() => setFailed(true)}
          className="max-h-[70%] max-w-[80%] object-contain"
        />
      ) : (
        <span
          className={`leading-none ${item.markClass}`}
          style={{ color: item.color }}
        >
          {item.mark}
        </span>
      )}
    </span>
  );
}

function PaymentOption({ item, isActive, onSelect, fullWidth = false, disabled = false }) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      disabled={disabled}
      onClick={() => onSelect(item.id)}
      className={`flex h-[52px] cursor-pointer items-center gap-3 rounded-[10px] border px-3 text-left text-[14px] font-medium text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 disabled:cursor-not-allowed disabled:opacity-60 ${
        fullWidth ? "w-full" : "w-auto"
      } ${
        isActive
          ? "border-[#5B3FD9] bg-[#EFEDFF]"
          : "border-transparent bg-[#F5F5F5] hover:bg-[#EEEEEE]"
      }`}
    >
      <LogoBadge item={item} />
      <span className="whitespace-nowrap">{item.name}</span>
    </button>
  );
}

function SectionTitle({ children, className = "" }) {
  return (
    <h2
      className={`m-0 text-[16px] font-bold leading-6 text-[#111111] ${className}`}
    >
      {children}
    </h2>
  );
}

function PaymentMethods({
  selectedId,
  onSelect,
  showMore,
  onToggleMore,
  supportedChannels = null,
  disabled = false,
}) {
  const tampilkan = (items) =>
    supportedChannels == null
      ? items
      : items.filter((item) => supportedChannels.includes(item.channel));
  const bankTersedia = tampilkan(BANKS);
  const ewalletTersedia = tampilkan(EWALLETS);
  const qrisTersedia = tampilkan(QRIS);

  return (
    <section className="rounded-[12px] border border-[#DCDCDC] bg-white p-5">
      <SectionTitle className="mb-4">
        Transfer Bank (Virtual Account)
      </SectionTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {bankTersedia.map((bank) => (
          <PaymentOption
            key={bank.id}
            item={bank}
            fullWidth
            isActive={selectedId === bank.id}
            onSelect={onSelect}
            disabled={disabled}
          />
        ))}
      </div>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
          showMore ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div
          className={`min-h-0 overflow-hidden transition-all duration-300 ease-in-out ${
            showMore ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
          }`}
        >
          {ewalletTersedia.length > 0 && (
            <>
              <SectionTitle className="mb-3 mt-5">E-Wallet</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {ewalletTersedia.map((wallet) => (
                  <PaymentOption
                    key={wallet.id}
                    item={wallet}
                    isActive={selectedId === wallet.id}
                    onSelect={onSelect}
                    disabled={disabled || !showMore}
                  />
                ))}
              </div>
            </>
          )}

          {qrisTersedia.length > 0 && (
            <>
              <SectionTitle className="mb-3 mt-5">Qris</SectionTitle>
              <div className="flex flex-wrap gap-3">
                {qrisTersedia.map((qris) => (
                  <PaymentOption
                    key={qris.id}
                    item={qris}
                    isActive={selectedId === qris.id}
                    onSelect={onSelect}
                    disabled={disabled || !showMore}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onToggleMore}
          aria-expanded={showMore}
          className="inline-flex cursor-pointer items-center gap-1 rounded text-[12px] font-medium text-[#5B3FD9] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40"
        >
          {showMore ? "Lebih sedikit" : "Lebih banyak"}
          <Icon
            icon="lucide:chevron-down"
            className={`h-3.5 w-3.5 transition-transform duration-300 ease-in-out ${
              showMore ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
    </section>
  );
}

function OrderSummary({
  roomName,
  orderId,
  subtotal,
  biayaLainnya,
  totalBayar,
  paymentStatus,
  onCheckStatus,
  checkingStatus = false,
}) {
  return (
    <aside
      aria-label="Ringkasan pesanan"
      className="rounded-[12px] border border-[#DCDCDC] bg-white px-7 pb-5 pt-4 text-left max-lg:px-5 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:self-start"
    >
      <p className="m-0 text-[12px] leading-5 text-[#555555]">
        Kode Transaksi: {orderId || "-"}
      </p>
      <h2 className="m-0 mt-1 text-[21px] font-bold leading-[1.18] tracking-[-0.24px] text-[#111111]">
        {roomName || "Ruangan"}
      </h2>

      <div className="mt-3 border-t border-[#DCDCDC]" />

      <div className="mt-4 rounded-[12px] bg-[#F5F5F5] px-5 pb-5 pt-4 text-[14px] text-[#111111] sm:text-[15px]">
        <dl className="m-0 space-y-1.5">
          <div className="flex items-center justify-between gap-4 leading-6">
            <dt>Subtotal</dt>
            <dd className="m-0">{formatCurrency(subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 leading-6">
            <dt>Biaya Lainnya</dt>
            <dd className="m-0">{formatCurrency(biayaLainnya)}</dd>
          </div>
          {paymentStatus && (
            <div className="flex items-center justify-between gap-4 leading-6">
              <dt>Status</dt>
              <dd className="m-0">{labelStatusPembayaran(paymentStatus)}</dd>
            </div>
          )}
        </dl>

        <div className="mt-5 border-t border-dashed border-[#BDBDBD]" />

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="leading-7">Total bayar</span>
          <span className="text-[20px] font-bold leading-7">
            {formatCurrency(totalBayar)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onCheckStatus}
          disabled={checkingStatus}
          className="h-11 w-full cursor-pointer rounded-[10px] bg-[#5B3FD9] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#4A32B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-[220px]"
        >
          {checkingStatus ? "Mengecek..." : "Cek Status Pembayaran"}
        </button>
      </div>
    </aside>
  );
}

function PaymentInstruction({ selectedMethod, paymentInfo }) {
  const [copied, setCopied] = useState(false);
  const [openInstruction, setOpenInstruction] = useState(null);

  // Ganti metode -> tutup accordion & reset status salin
  useEffect(() => {
    setOpenInstruction(null);
    setCopied(false);
  }, [selectedMethod.id]);

  useEffect(() => {
    if (!copied) return undefined;

    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function handleCopy() {
    const paymentNumber =
      paymentInfo?.vaNumber || paymentInfo?.paymentCode || paymentInfo?.qrString || "";
    if (!paymentNumber) return;
    try {
      await copyText(paymentNumber);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const isQris = selectedMethod.type === "qris";
  const numberLabel =
    selectedMethod.type === "bank" ? "No. Rekening" : "No. Pembayaran";
  const instructions = getInstructions(selectedMethod, paymentInfo);
  const paymentNumber = paymentInfo?.vaNumber || paymentInfo?.paymentCode || "";
  const paymentLink = paymentInfo?.deeplink || paymentInfo?.redirectUrl || "";
  const totalPembayaran =
    paymentInfo?.grossAmount ?? paymentInfo?.amount ?? 0;

  return (
    <section className="rounded-[12px] border border-[#DCDCDC] bg-white px-6 pb-4 pt-4 max-lg:px-5">
      <div className="flex items-center justify-between gap-4 border-b border-dashed border-[#BDBDBD] pb-3.5 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
        <span>Total Pembayaran</span>
        <span>{formatCurrency(totalPembayaran)}</span>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <LogoBadge
          key={selectedMethod.id}
          item={selectedMethod}
          variant="instruction"
        />
        <span className="text-[14px] font-semibold leading-6 text-[#111111]">
          {selectedMethod.name}
        </span>
      </div>

      {isQris ? (
        <>
          <div className="mt-3 flex min-h-[180px] items-center justify-center rounded-[10px] bg-[#F7F7F7] p-4">
            {paymentInfo?.qrUrl ? (
              <img
                src={paymentInfo.qrUrl}
                alt="Kode QR pembayaran"
                className="h-[180px] w-[180px] object-contain"
              />
            ) : paymentInfo?.qrString ? (
              <p className="max-w-[360px] break-all text-center text-[11px] leading-5 text-[#555555]">
                {paymentInfo.qrString}
              </p>
            ) : (
              <div className="flex h-[140px] w-[140px] items-center justify-center rounded-[8px] border border-dashed border-[#BDBDBD] bg-white text-center text-[11px] text-[#777777]">
                Kode QR
                <br />
                belum tersedia
              </div>
            )}
          </div>

          {paymentLink && !paymentInfo?.qrUrl && !paymentInfo?.qrString && (
            <a
              href={paymentLink}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-[#5B3FD9] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#4A32B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2"
            >
              Buka Pembayaran
            </a>
          )}
        </>
      ) : (
        <>
          {paymentNumber && (
            <div className="mt-3 flex h-14 items-center justify-between gap-4 rounded-[10px] bg-[#F7F7F7] pl-3.5 pr-3.5">
              <div className="min-w-0">
                <p className="m-0 text-[11px] leading-4 text-[#777777]">
                  {numberLabel}
                </p>
                <p className="m-0 text-[15px] font-medium leading-6 tracking-[0.01em] text-[#111111]">
                  {paymentNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                aria-label="Salin nomor"
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#2B2B2B] transition-colors hover:bg-[#ECECEC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40"
              >
                <Icon
                  icon={copied ? "lucide:check" : "solar:copy-bold"}
                  className={`h-5 w-5 ${copied ? "text-[#5B3FD9]" : ""}`}
                />
              </button>
            </div>
          )}

          {paymentLink && (
            <a
              href={paymentLink}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-[10px] bg-[#5B3FD9] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#4A32B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2"
            >
              Buka Pembayaran
            </a>
          )}
        </>
      )}

      <span className="sr-only" aria-live="polite">
        {copied ? "Nomor berhasil disalin" : ""}
      </span>

      <div className="mt-3 space-y-3 text-justify text-xs leading-[15px] text-[#333333]">
        <p className="m-0">
          Pembayaran akan diverifikasi secara otomatis dalam waktu maksimal 10
          menit setelah transaksi berhasil.
        </p>
        {selectedMethod.type === "bank" && (
          <p className="m-0">
            Pastikan pembayaran dilakukan menggunakan nomor Virtual Account yang
            tertera pada halaman ini. Gunakan nomor VA yang sama apabila kamu
            perlu mengulangi proses pembayaran untuk pesanan tersebut.
          </p>
        )}
      </div>

      <div className="mt-4 border-t border-dashed border-[#BDBDBD]" />

      <h3 className="m-0 mt-3.5 text-sm font-bold leading-6 text-[#111111]">
        Petunjuk Pembayaran
      </h3>

      <div className="mt-3 rounded-[10px] border border-[#DCDCDC] px-4">
        {instructions.map((instruction) => {
          const isOpen = openInstruction === instruction.id;

          return (
            <div
              key={instruction.id}
              className="border-b border-[#DCDCDC] last:border-b-0"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setOpenInstruction(isOpen ? null : instruction.id)
                }
                className="flex h-10 w-full cursor-pointer items-center justify-between gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/30"
              >
                <span className="text-xs font-bold text-[#111111]">
                  {instruction.title}
                </span>
                <Icon
                  icon="lucide:chevron-down"
                  className={`h-4 w-4 shrink-0 text-[#222222] transition-transform duration-300 ease-in-out ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              <div
                className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <ol
                  className={`m-0 min-h-0 list-none space-y-2 overflow-hidden p-0 transition-all duration-300 ease-in-out [&>li:last-child]:pb-4 ${
                    isOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
                  }`}
                >
                  {instruction.steps.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-xs leading-[15px] text-[#333333]"
                    >
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#EFEDFF] text-[10px] font-semibold text-[#5B3FD9]">
                        {index + 1}
                      </span>
                      <span className="pt-px">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          );
        })}
      </div>

      <p className="pt-3 mt-3 text-justify text-xs leading-[15px] text-[#333333]">
        Pembayaran yang telah berhasil dilakukan tidak dapat dibatalkan atau
        dikembalikan. Pastikan seluruh detail pesanan sudah sesuai sebelum
        melanjutkan pembayaran.
      </p>
    </section>
  );
}

/* ---------------- Halaman ---------------- */
function PaymentStatusModal({ status, onClose, onRetry }) {
  const isLoading = status === "loading";
  const shownStatus = useRetainedValue(status);
  const { mounted, visible } = usePopupTransition(Boolean(status));

  useEffect(() => {
    if (!status || isLoading) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [status, isLoading, onClose]);

  if (!mounted || !shownStatus) return null;
  const isPaid = shownStatus === "paid";
  const isPending = shownStatus === "pending";
  const isNoMethod = shownStatus === "nomethod";
  const isFailed = shownStatus === "failed";
  const isExpired = shownStatus === "expired";
  const isCancelled = shownStatus === "cancelled";
  const isError = shownStatus === "error";

  let title = "";
  let desc = "";
  let icon = "";
  let iconColor = "";
  let bgColor = "";

  if (isLoading) {
    title = "Memeriksa pembayaran...";
    desc = "Mohon tunggu sebentar.";
    icon = "lucide:loader-2";
    iconColor = "animate-spin text-[#5B3FD9]";
    bgColor = "bg-[#EFEDFF]";
  } else if (isPaid) {
    title = "Pembayaran Berhasil";
    desc = "Pembayaran kamu sudah kami terima. Terima kasih!";
    icon = "lucide:check-circle-2";
    iconColor = "text-[#16A34A]";
    bgColor = "bg-[#DCFCE7]";
  } else if (isPending) {
    title = "Belum Dibayar";
    desc =
      "Kami belum menerima pembayaran kamu. Selesaikan pembayaran, lalu cek lagi.";
    icon = "lucide:clock";
    iconColor = "text-[#D97706]";
    bgColor = "bg-[#FEF3C7]";
  } else if (isNoMethod) {
    title = "Pilih Metode Dulu";
    desc = "Pilih metode pembayaran terlebih dahulu sebelum mengecek status.";
    icon = "lucide:info";
    iconColor = "text-[#5B3FD9]";
    bgColor = "bg-[#EFEDFF]";
  } else if (isExpired) {
    title = "Pembayaran Kedaluwarsa";
    desc = "Batas waktu pembayaran sudah habis. Silakan buat pembayaran baru.";
    icon = "lucide:clock";
    iconColor = "text-[#DC2626]";
    bgColor = "bg-[#FEE2E2]";
  } else if (isFailed) {
    title = "Pembayaran Gagal";
    desc = "Pembayaran ditolak atau gagal diproses. Silakan coba metode lain.";
    icon = "lucide:alert-circle";
    iconColor = "text-[#DC2626]";
    bgColor = "bg-[#FEE2E2]";
  } else if (isCancelled) {
    title = "Pembayaran Dibatalkan";
    desc = "Transaksi pembayaran dibatalkan. Silakan buat pembayaran baru bila perlu.";
    icon = "lucide:alert-circle";
    iconColor = "text-[#D97706]";
    bgColor = "bg-[#FEF3C7]";
  } else if (isError) {
    title = "Gagal Mengecek Status";
    desc = "Terjadi gangguan saat memeriksa status pembayaran. Coba lagi sebentar lagi.";
    icon = "lucide:alert-circle";
    iconColor = "text-[#DC2626]";
    bgColor = "bg-[#FEE2E2]";
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(event) => {
        if (!isLoading && event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-center transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
      >
        {isPaid ? (
          <img
            src={paymentSuccessImage}
            alt=""
            draggable="false"
            className="mx-auto h-auto w-48"
          />
        ) : isPending || isExpired || isFailed || isCancelled || isError ? (
          <img
            src={paymentFailedImage}
            alt=""
            draggable="false"
            className="mx-auto h-auto w-48"
          />
        ) : (
          <span
            className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${bgColor}`}
          >
            <Icon icon={icon} className={`h-8 w-8 ${iconColor}`} />
          </span>
        )}

        <h2 className="m-0 mt-2 text-xl font-bold leading-[1.3] tracking-tight text-black">
          {title}
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.6] text-black/50">
          {desc}
        </p>

        {!isLoading && (
          <div className="mt-6 flex gap-3">
            {(isPending || isError) && (
              <button
                type="button"
                disabled={!status}
                onClick={onRetry}
                className="inline-flex flex-1 items-center justify-center rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cek Lagi
              </button>
            )}
            <button
              type="button"
              disabled={!status}
              onClick={onClose}
              className="inline-flex flex-1 items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPaid ? "Selesai" : "Tutup"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MetodePembayaran() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading, authFetch } = useAuth();
  const reservationState = location.state ?? {};
  const roomFromState = reservationState.room ?? null;
  const bookingIdDariUrl =
    new URLSearchParams(location.search).get("bookingId") || null;
  const [restoredBooking, setRestoredBooking] = useState(null);
  const [restoreSelesaiUntuk, setRestoreSelesaiUntuk] = useState(null);
  const restoringBooking =
    Boolean(bookingIdDariUrl) &&
    restoreSelesaiUntuk !== bookingIdDariUrl &&
    (authLoading || Boolean(user));
  const roomId =
    id || roomFromState?.id || restoredBooking?.ruanganId || "";
  const roomName =
    roomFromState?.nama || restoredBooking?.room?.name || "Ruangan";

  const subtotalAwal =
    restoredBooking?.grossAmount ??
    reservationState.subtotal ??
    reservationState.total ??
    (roomFromState?.harga && reservationState.duration
      ? roomFromState.harga * reservationState.duration
      : 0);
  const biayaLainnya = reservationState.biayaLainnya ?? 0;
  const totalAwal =
    restoredBooking?.grossAmount ??
    reservationState.totalBayar ??
    subtotalAwal + biayaLainnya;

  // null = belum ada metode dipilih -> tampilan awal (hanya kartu bank)
  const [selectedMethodId, setSelectedMethodId] = useState(null);
  const [showMore, setShowMore] = useState(false);
  const [statusModal, setStatusModal] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const paymentExpiredRef = useRef(false);
  const statusPollingRef = useRef(false);
  const [creatingMethodId, setCreatingMethodId] = useState(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [supportedChannels, setSupportedChannels] = useState(null);

  const selectedMethod =
    PAYMENT_METHODS.find((method) => method.id === selectedMethodId) ?? null;

  useEffect(() => {
    let active = true;

    authFetch("/pembayaran/metode")
      .then((response) => {
        if (!active) return;
        const data = Array.isArray(response?.data) ? response.data : [];
        setSupportedChannels(data.map((method) => method.id));
      })
      .catch(() => {
        if (active) setSupportedChannels(null);
      });

    return () => {
      active = false;
    };
  }, [authFetch]);

  useEffect(() => {
    if (!bookingIdDariUrl || authLoading || !user) return undefined;

    let active = true;

    async function loadBooking() {
      try {
        const response = await authFetch(`/reservasi/${bookingIdDariUrl}`);
        const data = response?.data ?? response;
        if (active) setRestoredBooking(data);
      } catch {
        if (active) setRestoredBooking(null);
      } finally {
        if (active) setRestoreSelesaiUntuk(bookingIdDariUrl);
      }
    }

    loadBooking();

    return () => {
      active = false;
    };
  }, [bookingIdDariUrl, user, authLoading, authFetch]);

  function simpanDraftDanKeLogin() {
    navigate("/login", {
      state: {
        from: {
          pathname: `${location.pathname}${location.search}`,
          state: reservationState,
        },
      },
    });
  }

  async function handlePaymentExpired() {
    if (paymentExpiredRef.current) return;
    paymentExpiredRef.current = true;

    const orderId =
      paymentInfo?.midtransOrderId || restoredBooking?.midtransOrderId;
    if (orderId && user) {
      try {
        const response = await authFetch(`/pembayaran/${orderId}/cancel`, {
          method: "POST",
        });
        const data = response?.data ?? response;
        if (data?.paymentStatus === "berhasil") {
          setPaymentInfo((current) =>
            current ? { ...current, ...data } : data,
          );
          setStatusModal("paid");
          paymentExpiredRef.current = false;
          return;
        }
      } catch {
        // Backend tetap menjadi sumber kebenaran; redirect tetap dilakukan.
      }
    }

    navigate(
      bookingIdDariUrl ? `/user/tiket-saya/${bookingIdDariUrl}` : "/ruangan",
      { replace: true },
    );
  }

  async function buatCharge(methodId) {
    const dateValue = restoredBooking
      ? toDateInputValue(restoredBooking.startAt)
      : toDateInputValue(reservationState.date);
    const startTimeValue = restoredBooking
      ? toHourInputValue(restoredBooking.startAt)
      : reservationState.startTime;
    const endTimeValue = restoredBooking
      ? toHourInputValue(restoredBooking.endAt)
      : reservationState.endTime;
    const unitCode =
      restoredBooking?.nomorUnit ||
      reservationState.selectedSeat ||
      reservationState.seat ||
      "";

    if (!roomId || !dateValue || !startTimeValue || !endTimeValue || !unitCode) {
      setPaymentError("Data reservasi belum lengkap. Silakan kembali ke halaman sebelumnya.");
      return;
    }

    setCreatingMethodId(methodId);
    setPaymentError("");
    setPaymentInfo(null);

    try {
      let bookingIdToUse =
        paymentInfo?.bookingId ||
        restoredBooking?.id ||
        bookingIdDariUrl ||
        reservationState.bookingId ||
        null;

      if (!bookingIdToUse) {
        const bookingResponse = await authFetch("/reservasi", {
          method: "POST",
          body: {
            ruanganId: roomId,
            date: dateValue,
            startTime: startTimeValue,
            endTime: endTimeValue,
            unitCode,
          },
        });
        const booking = bookingResponse?.data ?? bookingResponse;
        bookingIdToUse = booking.id;
      }

      const response = await authFetch("/pembayaran/charge", {
        method: "POST",
        body: {
          bookingId: bookingIdToUse,
          channel: methodId,
        },
      });
      const data = response?.data ?? response;
      setPaymentInfo(data);
    } catch (err) {
      if (err?.code === "RESERVATION_TIME_PASSED") {
        await handlePaymentExpired();
        return;
      }
      setPaymentError(err?.message || "Gagal membuat transaksi pembayaran.");
    } finally {
      setCreatingMethodId(null);
    }
  }

  async function handleSelectMethod(methodId) {
    setSelectedMethodId(methodId);
    setPaymentError("");

    if (authLoading) return;
    if (!user) {
      simpanDraftDanKeLogin();
      return;
    }

    await buatCharge(methodId);
  }

  function modalDariStatus(status) {
    if (status === "berhasil") return "paid";
    if (status === "kadaluwarsa") return "expired";
    if (status === "dibatalkan") return "cancelled";
    if (status === "gagal") return "failed";
    return "pending";
  }

  async function handleCheckStatus() {
    if (!selectedMethod || !paymentInfo?.midtransOrderId) {
      setStatusModal("nomethod");
      return;
    }
    if (!user) {
      simpanDraftDanKeLogin();
      return;
    }

    setCheckingStatus(true);
    setStatusModal("loading");

    try {
      const response = await authFetch(
        `/pembayaran/${paymentInfo.midtransOrderId}/status`,
      );
      const data = response?.data ?? response;
      setPaymentInfo((current) => (current ? { ...current, ...data } : data));
      setStatusModal(modalDariStatus(data?.paymentStatus));
    } catch {
      setStatusModal("error");
    } finally {
      setCheckingStatus(false);
    }
  }

  // Polling otomatis: status bisa terkonfirmasi dari webhook/backend
  // tanpa user harus menekan tombol cek status.
  useEffect(() => {
    const orderId = paymentInfo?.midtransOrderId;
    if (!orderId || !user || paymentInfo?.paymentStatus !== "menunggu_pembayaran") {
      return undefined;
    }

    let active = true;

    async function periksaSekali() {
      if (statusPollingRef.current) return;
      statusPollingRef.current = true;

      try {
        const response = await authFetch(`/pembayaran/${orderId}/status`);
        const data = response?.data ?? response;
        if (!active) return;

        setPaymentInfo((current) =>
          current ? { ...current, ...data } : data,
        );
        if (data?.paymentStatus === "berhasil") setStatusModal("paid");
        else if (data?.paymentStatus === "kadaluwarsa") setStatusModal("expired");
        else if (data?.paymentStatus === "dibatalkan") setStatusModal("cancelled");
        else if (data?.paymentStatus === "gagal") setStatusModal("failed");
      } catch {
        // Polling berikutnya akan mencoba lagi.
      } finally {
        statusPollingRef.current = false;
      }
    }

    periksaSekali();
    const interval = setInterval(periksaSekali, 5000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [paymentInfo?.midtransOrderId, paymentInfo?.paymentStatus, user, authFetch]);

  // Batas waktu pembayaran dihitung dari transaksi pertama kali dibuat;
  // backend memakai ulang expires_at yang sama saat user memilih metode
  // pembayaran lain untuk booking yang sama.
  const timerExpiresAt =
    paymentInfo?.expiresAt ||
    (restoredBooking?.paymentStatus === "menunggu_pembayaran"
      ? restoredBooking.expiresAt
      : null);

  if (!roomId && restoringBooking) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-white text-[#111111]">
        <Header />
        <main className="flex flex-1 items-center justify-center px-5 py-16">
          <p className="text-sm font-medium text-black/50">
            Memuat pembayaran...
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!roomId) {
    return <Navigate to="/ruangan" replace />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-[#111111]">
      <Header />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1200px] px-5 pb-20 pt-10 text-left md:px-8 lg:pb-24 lg:pt-16 xl:px-0">
          <Breadcrumb roomName={roomName} />
          <div className="mt-6">
            <Stepper />
          </div>

          {/* Timer berdasarkan batas waktu dari backend/Midtrans */}
          {timerExpiresAt && (
            <CountdownTimer
              key={timerExpiresAt}
              expiresAt={timerExpiresAt}
              onExpire={handlePaymentExpired}
            />
          )}

          <h1 className="mb-3 mt-8 text-[21px] font-bold leading-[1.18] tracking-[-0.24px] text-black">
            Metode Pembayaran
          </h1>

          {/*
            Grid 2 kolom. Kartu "Individual Desk" (OrderSummary) membentang
            di 3 baris kolom kanan dan memakai position: sticky.
            Jangan beri overflow-hidden pada elemen induknya, karena itu
            mematikan sticky.
          */}
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[70fr_49fr] lg:items-start lg:gap-6">
            <div className="lg:col-start-1">
              {paymentError && (
                <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.04] px-4 py-3 text-[13px] font-medium leading-[1.5] text-red-600">
                  <Icon
                    icon="lucide:alert-circle"
                    className="mt-0.5 h-4 w-4 shrink-0"
                  />
                  <span>{paymentError}</span>
                </div>
              )}
              <PaymentMethods
                selectedId={selectedMethodId}
                onSelect={handleSelectMethod}
                showMore={showMore}
                onToggleMore={() => setShowMore((previous) => !previous)}
                supportedChannels={supportedChannels}
                disabled={Boolean(creatingMethodId)}
              />

              {selectedMethod && creatingMethodId === selectedMethod.id && (
                <div className="mt-4 flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border border-dashed border-[#BDBDBD] bg-white px-6 py-2.5 text-[12px] text-[#333333]">
                  <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin text-[#5B3FD9]" />
                  Membuat pembayaran...
                </div>
              )}

              {selectedMethod &&
                paymentInfo &&
                paymentInfo.channel === selectedMethod.channel && (
                  <div className="mt-6">
                    <h2 className="m-0 mb-3.5 text-[20px] font-bold leading-7 text-[#111111] sm:text-[22px]">
                      Instruksi Pembayaran
                    </h2>
                    <PaymentInstruction
                      selectedMethod={selectedMethod}
                      paymentInfo={paymentInfo}
                    />
                  </div>
                )}
            </div>

            <OrderSummary
              roomName={roomName}
              orderId={paymentInfo?.midtransOrderId || reservationState.midtransOrderId || "-"}
              subtotal={paymentInfo?.grossAmount ?? subtotalAwal}
              biayaLainnya={biayaLainnya}
              totalBayar={paymentInfo?.grossAmount ?? totalAwal}
              paymentStatus={paymentInfo?.paymentStatus}
              onCheckStatus={handleCheckStatus}
              checkingStatus={checkingStatus}
            />

          </div>
        </div>
      </main>

      <PaymentStatusModal
        status={statusModal}
        onClose={() => setStatusModal(null)}
        onRetry={handleCheckStatus}
      />

      <Footer />
    </div>
  );
}

export default MetodePembayaran;
