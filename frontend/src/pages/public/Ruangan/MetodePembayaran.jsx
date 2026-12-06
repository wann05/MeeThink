import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "@iconify/react";
import Header from "../../../components/cummon/Header.jsx";
import Footer from "../../../components/cummon/Footer.jsx";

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
    type: "bank",
    name: "BCA Virtual Account",
    shortName: "BCA",
    logo: "/images/logo-bca.png",
    mark: "BCA",
    color: "#0A5BA9",
    markClass: "text-[15px] font-extrabold italic tracking-tight",
    number: "12345 0000 1234 567",
  },
  {
    id: "bri",
    type: "bank",
    name: "BRI Virtual Account",
    shortName: "BRI",
    logo: "/images/logo-bri.png",
    mark: "BRI",
    color: "#00529C",
    markClass: "text-[15px] font-extrabold tracking-tight",
    number: "88810 0000 7654 321",
  },
  {
    id: "bni",
    type: "bank",
    name: "BNI Virtual Account",
    shortName: "BNI",
    logo: "/images/logo-bni.png",
    mark: "BNI",
    color: "#00697C",
    markClass: "text-[15px] font-bold",
    number: "98812 0000 2468 135",
  },
  {
    id: "mandiri",
    type: "bank",
    name: "Mandiri Virtual Account",
    shortName: "Mandiri",
    logo: "/images/logo-mandiri.png",
    mark: "mandiri",
    color: "#003D79",
    markClass: "text-[11px] font-bold italic",
    number: "89508 0000 1357 924",
  },
];

const EWALLETS = [
  {
    id: "dana",
    type: "ewallet",
    name: "DANA",
    shortName: "DANA",
    logo: "/images/logo-dana.png",
    mark: "DANA",
    color: "#108EE9",
    markClass: "text-[11px] font-extrabold tracking-[0.12em]",
    number: "0813 6331 4897",
  },
  {
    id: "gopay",
    type: "ewallet",
    name: "GoPay",
    shortName: "GoPay",
    logo: "/images/logo-gopay.png",
    mark: "gopay",
    color: "#00AED6",
    markClass: "text-[12px] font-bold",
    number: "0813 6331 4897",
  },
  {
    id: "shopeepay",
    type: "ewallet",
    name: "ShopeePay",
    shortName: "ShopeePay",
    logo: "/images/logo-shopeepay.png",
    mark: "ShopeePay",
    color: "#EE4D2D",
    markClass: "text-[10px] font-bold",
    number: "0813 6331 4897",
  },
];

const QRIS = [
  {
    id: "qris",
    type: "qris",
    name: "Qris",
    shortName: "QRIS",
    logo: "/images/logo-qris.png",
    mark: "QRIS",
    color: "#111111",
    markClass: "text-[13px] font-black tracking-tight",
    number: "",
  },
];

const PAYMENT_METHODS = [...BANKS, ...EWALLETS, ...QRIS];

const STEPS = ["Detail Pesanan", "Tinjauan", "Pilih Metode Bayar"];

const ORDER_ID = "202611273458";
const TOTAL_PRICE = "IDR 5,000";
const INITIAL_SECONDS = 15 * 60;

/* Instruksi menyesuaikan metode yang dipilih */
function getInstructions(method) {
  if (method.type === "bank") {
    return [
      {
        id: "mbanking",
        title: "Transfer Melalui mBanking",
        steps: [
          "Buka aplikasi mBanking dan pilih menu m-Transfer.",
          `Pilih ${method.name} sebagai tujuan transfer.`,
          `Masukkan nomor Virtual Account ${method.number}.`,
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
          `Masukkan nomor Virtual Account ${method.number}.`,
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
          `Buka aplikasi ${method.shortName} dan pilih menu Bayar / Transfer.`,
          `Masukkan nomor pembayaran ${method.number}.`,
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

function Breadcrumb() {
  return (
    <nav
      aria-label="Breadcrumb"
      className="text-[14px] text-[#111111] sm:text-[16px]"
    >
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0 leading-6">
        <li>
          <Link
            to="/ruangan"
            className="transition-colors hover:text-[#5B3FD9]"
          >
            Ruangan
          </Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>Individual Desk</li>
        <li aria-hidden="true">/</li>
        <li aria-current="page">Booking</li>
      </ol>
    </nav>
  );
}

function Stepper() {
  return (
    <ol className="m-0 mx-auto mt-9 flex w-fit list-none items-start p-0">
      {STEPS.map((label, index) => {
        const isActive = index === STEPS.length - 1;
        const isLast = index === STEPS.length - 1;

        return (
          <li key={label} className="flex items-start">
            {/* Lebar kolom = lebar lingkaran; label dibiarkan meluber & tetap di tengah */}
            <div className="flex w-9 shrink-0 flex-col items-center">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-[15px] ${
                  isActive
                    ? "bg-[#5B3FD9] font-medium text-white"
                    : "border border-[#CFCFCF] bg-white text-[#7A7A7A]"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`mt-1.5 whitespace-nowrap text-[12px] leading-5 sm:text-[15px] ${
                  isActive ? "text-[#111111]" : "text-[#8A8A8A]"
                }`}
              >
                {label}
              </span>
            </div>

            {!isLast && (
              <span
                aria-hidden="true"
                className="mx-3 mt-[18px] h-px w-8 shrink-0 bg-[#CFCFCF] sm:w-[80px]"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function CountdownTimer() {
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((previous) => (previous > 0 ? previous - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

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

function PaymentOption({ item, isActive, onSelect, fullWidth = false }) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      onClick={() => onSelect(item.id)}
      className={`flex h-[52px] cursor-pointer items-center gap-3 rounded-[10px] border px-3 text-left text-[14px] font-medium text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 ${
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

function PaymentMethods({ selectedId, onSelect, showMore, onToggleMore }) {
  return (
    <section className="rounded-[12px] border border-[#DCDCDC] bg-white p-5 lg:max-w-[680px]">
      <SectionTitle className="mb-4">
        Transfer Bank (Virtual Account)
      </SectionTitle>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {BANKS.map((bank) => (
          <PaymentOption
            key={bank.id}
            item={bank}
            fullWidth
            isActive={selectedId === bank.id}
            onSelect={onSelect}
          />
        ))}
      </div>

      {showMore && (
        <>
          <SectionTitle className="mb-3 mt-5">E-Wallet</SectionTitle>
          <div className="flex flex-wrap gap-3">
            {EWALLETS.map((wallet) => (
              <PaymentOption
                key={wallet.id}
                item={wallet}
                isActive={selectedId === wallet.id}
                onSelect={onSelect}
              />
            ))}
          </div>

          <SectionTitle className="mb-3 mt-5">Qris</SectionTitle>
          <div className="flex flex-wrap gap-3">
            {QRIS.map((qris) => (
              <PaymentOption
                key={qris.id}
                item={qris}
                isActive={selectedId === qris.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        </>
      )}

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
            className={`h-3.5 w-3.5 transition-transform ${
              showMore ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
    </section>
  );
}

function OrderSummary({ onCheckStatus }) {
  return (
    <aside
      aria-label="Ringkasan pesanan"
      className="mt-6 rounded-[12px] border border-[#DCDCDC] bg-white px-7 pb-5 pt-4 max-lg:px-5 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-start"
    >
      <p className="m-0 text-[12px] leading-5 text-[#555555]">
        Order ID: {ORDER_ID}
      </p>
      <h2 className="m-0 mt-1 text-[22px] font-bold leading-8 text-[#111111]">
        Individual Desk
      </h2>

      <div className="mt-3 border-t border-[#DCDCDC]" />

      <div className="mt-4 rounded-[12px] bg-[#F5F5F5] px-5 pb-5 pt-4 text-[14px] text-[#111111] sm:text-[15px]">
        <dl className="m-0 space-y-1.5">
          <div className="flex items-center justify-between gap-4 leading-6">
            <dt>Subtotal</dt>
            <dd className="m-0">IDR 5,000</dd>
          </div>
          <div className="flex items-center justify-between gap-4 leading-6">
            <dt>Biaya Lainnya</dt>
            <dd className="m-0">IDR 0</dd>
          </div>
          <div className="flex items-center justify-between gap-4 leading-6">
            <dt>Diskon</dt>
            <dd className="m-0">0%</dd>
          </div>
        </dl>

        <div className="mt-5 border-t border-dashed border-[#BDBDBD]" />

        <div className="mt-4 flex items-center justify-between gap-4">
          <span className="leading-7">Total bayar</span>
          <span className="text-[20px] font-bold leading-7">{TOTAL_PRICE}</span>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onCheckStatus}
          className="h-11 w-full cursor-pointer rounded-[10px] bg-[#5B3FD9] px-5 text-[15px] font-medium text-white transition-colors hover:bg-[#4A32B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/40 focus-visible:ring-offset-2 sm:w-[220px]"
        >
          Cek Status Pembayaran
        </button>
      </div>
    </aside>
  );
}

function PaymentInstruction({ selectedMethod }) {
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
    try {
      await copyText(selectedMethod.number);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const isQris = selectedMethod.type === "qris";
  const numberLabel =
    selectedMethod.type === "bank" ? "No. Rekening" : "No. Pembayaran";
  const instructions = getInstructions(selectedMethod);

  return (
    <section className="rounded-[12px] border border-[#DCDCDC] bg-white px-6 pb-4 pt-4 max-lg:px-5">
      <div className="flex items-center justify-between gap-4 border-b border-dashed border-[#BDBDBD] pb-3.5 text-[14px] leading-6 text-[#111111] sm:text-[15px]">
        <span>Total Pembayaran</span>
        <span>{TOTAL_PRICE}</span>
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
        <div className="mt-3 flex h-[180px] items-center justify-center rounded-[10px] bg-[#F7F7F7]">
          {/* Ganti dengan gambar QR asli: <img src="/payment/qris-code.png" ... /> */}
          <div className="flex h-[140px] w-[140px] items-center justify-center rounded-[8px] border border-dashed border-[#BDBDBD] bg-white text-center text-[11px] text-[#777777]">
            Kode QR
            <br />
            (placeholder)
          </div>
        </div>
      ) : (
        <div className="mt-3 flex h-14 items-center justify-between gap-4 rounded-[10px] bg-[#F7F7F7] pl-3.5 pr-3.5">
          <div className="min-w-0">
            <p className="m-0 text-[11px] leading-4 text-[#777777]">
              {numberLabel}
            </p>
            <p className="m-0 text-[15px] font-medium leading-6 tracking-[0.01em] text-[#111111]">
              {selectedMethod.number}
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

      <span className="sr-only" aria-live="polite">
        {copied ? "Nomor berhasil disalin" : ""}
      </span>

      <div className="mt-3 space-y-3 text-justify text-[11px] leading-[15px] text-[#333333]">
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

      <h3 className="m-0 mt-3.5 text-[14px] font-bold leading-6 text-[#111111]">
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
                <span className="text-[12px] font-bold text-[#111111]">
                  {instruction.title}
                </span>
                <Icon
                  icon="lucide:chevron-down"
                  className={`h-4 w-4 shrink-0 text-[#222222] transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <ol className="m-0 list-none space-y-2 p-0 pb-4">
                  {instruction.steps.map((step, index) => (
                    <li
                      key={step}
                      className="flex items-start gap-2.5 text-[11px] leading-[15px] text-[#333333]"
                    >
                      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#EFEDFF] text-[10px] font-semibold text-[#5B3FD9]">
                        {index + 1}
                      </span>
                      <span className="pt-px">{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          );
        })}
      </div>

      <p className="m-0 mt-3 text-justify text-[11px] leading-[15px] text-[#333333]">
        Pembayaran yang telah berhasil dilakukan tidak dapat dibatalkan atau
        dikembalikan. Pastikan seluruh detail pesanan sudah sesuai sebelum
        melanjutkan pembayaran.
      </p>
    </section>
  );
}

/* ---------------- Halaman ---------------- */
function PaymentStatusModal({ status, onClose, onRetry }) {
  if (!status) return null;

  const isLoading = status === "loading";
  const isPaid = status === "paid";
  const isPending = status === "pending";
  const isNoMethod = status === "nomethod";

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
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5">
      <div className="w-full max-w-[380px] rounded-[14px] bg-white px-6 pb-6 pt-7 text-center shadow-xl">
        <span
          className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${bgColor}`}
        >
          <Icon icon={icon} className={`h-8 w-8 ${iconColor}`} />
        </span>

        <h2 className="m-0 mt-4 text-[18px] font-bold text-[#111111]">
          {title}
        </h2>
        <p className="m-0 mt-2 text-[14px] leading-5 text-[#555555]">{desc}</p>

        {!isLoading && (
          <div className="mt-6 flex gap-3">
            {isPending && (
              <button
                type="button"
                onClick={onRetry}
                className="h-11 flex-1 cursor-pointer rounded-[10px] border border-[#5B3FD9] bg-white text-[14px] font-medium text-[#5B3FD9] hover:bg-[#EFEDFF]"
              >
                Cek Lagi
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-11 flex-1 cursor-pointer rounded-[10px] bg-[#5B3FD9] text-[14px] font-medium text-white hover:bg-[#4A32B8]"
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
  // null = belum ada metode dipilih -> tampilan awal (hanya kartu bank)
  const [selectedMethodId, setSelectedMethodId] = useState(null);
  const [showMore, setShowMore] = useState(false);

  const selectedMethod =
    PAYMENT_METHODS.find((method) => method.id === selectedMethodId) ?? null;
  const [statusModal, setStatusModal] = useState(null);
  const attemptRef = useRef(0);

  function checkPaymentStatus() {
    attemptRef.current += 1;
    const result = attemptRef.current >= 2 ? "paid" : "pending";
    return new Promise((resolve) => setTimeout(() => resolve(result), 1200));
  }

  async function handleCheckStatus() {
    if (!selectedMethod) {
      setStatusModal("nomethod");
      return;
    }
    setStatusModal("loading");
    const result = await checkPaymentStatus();
    setStatusModal(result);
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-[#111111]">
      <Header />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-[1180px] px-5 pb-16 pt-10 lg:pb-[120px] lg:pt-[56px]">
          <Breadcrumb />
          <Stepper />

          {/* Timer baru muncul setelah user memilih metode pembayaran */}
          {selectedMethod && <CountdownTimer />}

          <h1
            className={`m-0 mb-4 text-[20px] font-medium leading-7 text-[#111111] sm:text-[22px] ${
              selectedMethod ? "mt-7" : "mt-12"
            }`}
          >
            Metode Pembayaran
          </h1>

          {/*
            Grid 2 kolom. Kartu "Individual Desk" (OrderSummary) membentang
            di 3 baris kolom kanan dan memakai position: sticky.
            Jangan beri overflow-hidden pada elemen induknya, karena itu
            mematikan sticky.
          */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,684fr)_minmax(0,478fr)] lg:gap-x-[17px]">
            <div className="lg:col-start-1">
              <PaymentMethods
                selectedId={selectedMethodId}
                onSelect={setSelectedMethodId}
                showMore={showMore}
                onToggleMore={() => setShowMore((previous) => !previous)}
              />
            </div>

            <OrderSummary onCheckStatus={handleCheckStatus} />

            {selectedMethod && (
              <>
                <div className="mt-8 lg:col-start-1 lg:mt-6">
                  <h2 className="m-0 mb-3.5 text-[20px] font-bold leading-7 text-[#111111] sm:text-[22px]">
                    Instruksi Pembayaran
                  </h2>
                  <PaymentInstruction selectedMethod={selectedMethod} />
                </div>

                {/* <div className="mt-5 flex min-h-[42px] items-center rounded-[10px] border border-dashed border-[#BDBDBD] bg-white px-6 py-2.5 text-[12px] italic text-[#333333] max-lg:px-5 lg:col-start-1">
                  Pembayaran ini hanya simulasi!
                </div> */}
              </>
            )}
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
