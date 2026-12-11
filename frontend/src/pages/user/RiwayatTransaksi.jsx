import { useCallback, useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";

const PER_PAGE = 10;

const JENIS_OPTIONS = ["Semua Jenis", "Booking Ruangan", "Mee Food"];
const STATUS_OPTIONS = [
  "Semua Status",
  "Menunggu Pembayaran",
  "Berhasil",
  "Gagal",
  "Dibatalkan",
  "Kadaluwarsa",
];

const STATUS_BADGE_STYLES = {
  "Menunggu Pembayaran": "bg-amber-50 text-amber-700",
  Berhasil: "bg-emerald-50 text-emerald-700",
  Gagal: "bg-red-50 text-red-600",
  Dibatalkan: "bg-black/5 text-black/60",
  Kadaluwarsa: "bg-red-50 text-red-600",
};

const JENIS_BADGE_STYLES = {
  "Booking Ruangan": "bg-primary/10 text-primary",
  "Mee Food": "bg-navy/10 text-navy",
};

const INPUT_CLASS =
  "w-full rounded-lg border border-black/10 bg-white px-3.5 py-2.5 text-sm font-medium text-black outline-none transition-colors placeholder:text-black/25 focus:border-primary focus:ring-2 focus:ring-primary/20";

const BUTTON_SECONDARY =
  "inline-flex items-center justify-center rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40";

const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";

const NAMA_BULAN = [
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

const pad = (value) => String(value).padStart(2, "0");

function toDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatTanggal(date) {
  if (!date) return "-";
  return `${pad(date.getDate())} ${NAMA_BULAN[date.getMonth()]} ${date.getFullYear()}`;
}

function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

function mapTransaction(row) {
  return {
    id: row?.id || "-",
    tanggal: toDate(row?.tanggal),
    jenis: row?.jenis || "-",
    metode: row?.metode || "-",
    status: row?.status || "-",
    total: Number(row?.total) || 0,
    kodeSumber: row?.kodeSumber || row?.id || "-",
    booking: row?.booking
      ? {
          ...row.booking,
          tanggalPenggunaan: toDate(row.booking.tanggalPenggunaan),
        }
      : undefined,
    pesanan: row?.pesanan
      ? {
          ...row.pesanan,
          items: (row.pesanan.items || []).map((item) => ({
            nama: item?.nama || "-",
            jumlah: Number(item?.jumlah) || 0,
            harga: Number(item?.harga) || 0,
          })),
        }
      : undefined,
  };
}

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

function SummaryCard({ label, value, icon }) {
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

function FilterSelect({ value, onChange, label, children }) {
  return (
    <div className="relative w-full">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        className={`${INPUT_CLASS} cursor-pointer appearance-none pr-10`}
      >
        {children}
      </select>
      <Icon
        icon="bx:chevron-down"
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
      />
    </div>
  );
}

function Modal({ title, description, onClose, children }) {
  useEffect(() => {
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
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-left"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="m-0 text-lg font-bold leading-[1.3] tracking-tight text-black">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm font-medium leading-[1.5] text-black/50">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-black/40 transition-colors hover:bg-black/5 hover:text-black"
          >
            <Icon icon="bx:x" aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-[14px] leading-[1.5]">
      <span className="shrink-0 font-medium text-black/50">{label}</span>
      <span className="text-right font-semibold break-words text-black">
        {value}
      </span>
    </div>
  );
}

function TransactionDetail({ transaction, onClose }) {
  const isBooking = transaction.jenis === "Booking Ruangan";

  return (
    <Modal
      title="Detail Transaksi"
      description={transaction.id}
      onClose={onClose}
    >
      <div className="space-y-5">
        <section>
          <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
            Informasi Transaksi
          </h3>
          <div className="space-y-2.5">
            <InfoRow label="Kode Transaksi" value={transaction.id} />
            <InfoRow
              label="Tanggal Transaksi"
              value={formatTanggal(transaction.tanggal)}
            />
            <InfoRow
              label="Jenis Transaksi"
              value={<JenisBadge jenis={transaction.jenis} />}
            />
            <InfoRow label="Metode Pembayaran" value={transaction.metode} />
            <InfoRow
              label="Status Pembayaran"
              value={<StatusBadge status={transaction.status} />}
            />
            <InfoRow
              label="Total Pembayaran"
              value={formatRupiah(transaction.total)}
            />
          </div>
        </section>

        {isBooking ? (
          <section className="border-t border-black/10 pt-5">
            <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
              Informasi Booking
            </h3>
            <div className="space-y-2.5">
              <InfoRow
                label="Kode Booking"
                value={transaction.booking?.kode || "-"}
              />
              <InfoRow
                label="Nama Ruangan"
                value={transaction.booking?.ruangan || "-"}
              />
              <InfoRow
                label="Tanggal Penggunaan"
                value={formatTanggal(transaction.booking?.tanggalPenggunaan)}
              />
              <InfoRow
                label="Waktu Mulai"
                value={transaction.booking?.mulai || "-"}
              />
              <InfoRow
                label="Waktu Selesai"
                value={transaction.booking?.selesai || "-"}
              />
              <InfoRow
                label="Durasi Penggunaan"
                value={transaction.booking?.durasi || "-"}
              />
            </div>
          </section>
        ) : (
          <section className="border-t border-black/10 pt-5">
            <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
              Informasi Pesanan Mee Food
            </h3>
            <div className="space-y-2.5">
              <InfoRow
                label="Kode Pesanan"
                value={transaction.pesanan?.kode || "-"}
              />
              <InfoRow
                label="Nomor Meja/Ruangan"
                value={transaction.pesanan?.meja || "-"}
              />

              <div className="divide-y divide-black/10 rounded-lg border border-black/10 px-3.5">
                {(transaction.pesanan?.items || []).length > 0 ? (
                  transaction.pesanan.items.map((item, index) => (
                    <div
                      key={`${item.nama}-${index}`}
                      className="flex items-start justify-between gap-4 py-2.5 text-[14px] leading-[1.5]"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-black">{item.nama}</p>
                        <p className="text-xs font-medium text-black/50">
                          {item.jumlah} x {formatRupiah(item.harga)}
                        </p>
                      </div>
                      <p className="shrink-0 font-semibold text-black">
                        {formatRupiah(item.harga * item.jumlah)}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="py-2.5 text-[13px] font-medium text-black/50">
                    Belum ada rincian item.
                  </p>
                )}
              </div>

              <InfoRow
                label="Total Pesanan"
                value={formatRupiah(transaction.total)}
              />
            </div>
          </section>
        )}

        <div className="flex justify-end border-t border-black/10 pt-4">
          <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function RiwayatTransaksi() {
  const { authFetch } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(true);
  const [transactionsError, setTransactionsError] = useState("");
  const [search, setSearch] = useState("");
  const [jenis, setJenis] = useState("Semua Jenis");
  const [status, setStatus] = useState("Semua Status");
  const [metode, setMetode] = useState("Semua Metode");
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState(null);

  const fetchTransactions = useCallback(async () => {
    const response = await authFetch("/transaksi/saya");
    const data = Array.isArray(response?.data) ? response.data : [];
    return data.map(mapTransaction);
  }, [authFetch]);

  const loadTransactions = useCallback(async () => {
    try {
      setTransactions(await fetchTransactions());
      setTransactionsError("");
    } catch (err) {
      setTransactionsError(err?.message || "Gagal memuat riwayat transaksi.");
    } finally {
      setLoadingTransactions(false);
    }
  }, [fetchTransactions]);

  useEffect(() => {
    let active = true;

    async function muatTransaksi() {
      try {
        const data = await fetchTransactions();
        if (!active) return;
        setTransactions(data);
        setTransactionsError("");
      } catch (err) {
        if (active) setTransactionsError(err?.message || "Gagal memuat riwayat transaksi.");
      } finally {
        if (active) setLoadingTransactions(false);
      }
    }

    muatTransaksi();

    return () => {
      active = false;
    };
  }, [fetchTransactions]);

  const summary = useMemo(() => {
    return transactions.reduce(
      (accumulator, transaction) => {
        accumulator.total += 1;
        if (transaction.status === "Berhasil") accumulator.berhasil += 1;
        if (transaction.status === "Menunggu Pembayaran") {
          accumulator.menunggu += 1;
        }
        return accumulator;
      },
      { total: 0, berhasil: 0, menunggu: 0 },
    );
  }, [transactions]);

  const metodeOptions = useMemo(() => {
    return [
      ...new Set(
        transactions
          .map((transaction) => transaction.metode)
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b)),
      ),
    ];
  }, [transactions]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return transactions
      .filter((transaction) => {
        const matchSearch =
          !query ||
          transaction.id.toLowerCase().includes(query) ||
          transaction.kodeSumber.toLowerCase().includes(query);
        const matchJenis = jenis === "Semua Jenis" || transaction.jenis === jenis;
        const matchStatus =
          status === "Semua Status" || transaction.status === status;
        const matchMetode =
          metode === "Semua Metode" || transaction.metode === metode;

        return matchSearch && matchJenis && matchStatus && matchMetode;
      })
      .sort((a, b) => (b.tanggal?.getTime() || 0) - (a.tanggal?.getTime() || 0));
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

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Riwayat Transaksi
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Pantau seluruh transaksi booking ruangan dan Mee Food milikmu di
          meeThink
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
        <SummaryCard
          label="Total Transaksi"
          value={summary.total}
          icon="reicon:bill-filled"
        />
        <SummaryCard
          label="Transaksi Berhasil"
          value={summary.berhasil}
          icon="bx:check-circle"
        />
        <SummaryCard
          label="Menunggu Pembayaran"
          value={summary.menunggu}
          icon="bx:time"
        />
      </div>

      <div className="mt-6 rounded-xl border border-black/10 bg-white p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:flex-nowrap xl:items-center">
          <div className="relative w-full sm:col-span-2 xl:w-auto xl:min-w-[200px] xl:flex-[2.5]">
            <Icon
              icon="bx:search"
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari kode transaksi..."
              aria-label="Cari kode transaksi"
              className={`${INPUT_CLASS} pl-10`}
            />
          </div>

          <div className="w-full xl:w-auto xl:min-w-[120px] xl:flex-1">
            <FilterSelect
              value={jenis}
              onChange={(value) => {
                setJenis(value);
                setPage(1);
              }}
              label="Filter jenis transaksi"
            >
              {JENIS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className="w-full xl:w-auto xl:min-w-[140px] xl:flex-1">
            <FilterSelect
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              label="Filter status pembayaran"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>
          </div>

          <div className="w-full xl:w-auto xl:min-w-[120px] xl:flex-1">
            <FilterSelect
              value={metode}
              onChange={(value) => {
                setMetode(value);
                setPage(1);
              }}
              label="Filter metode pembayaran"
            >
              <option value="Semua Metode">Semua Metode</option>
              {metodeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!filtersActive}
            className={`${BUTTON_SECONDARY} w-full shrink-0 sm:col-span-2 xl:w-auto`}
          >
            <Icon
              icon="bx:refresh"
              aria-hidden="true"
              className="mr-1.5 h-4 w-4"
            />
            Reset Filter
          </button>
        </div>
      </div>

      <section className="mt-6 overflow-hidden rounded-xl border border-black/10 bg-white">
        {loadingTransactions ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Icon
              icon="lucide:loader-circle"
              className="h-7 w-7 animate-spin text-primary"
            />
            <p className="mt-4 text-sm font-semibold text-black">
              Memuat transaksi...
            </p>
          </div>
        ) : transactionsError && rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <Icon icon="bx:error" aria-hidden="true" className="h-5 w-5 text-red-500" />
            </div>
            <p className="mt-4 text-sm font-semibold text-black">
              Gagal memuat transaksi
            </p>
            <p className="mt-1 text-sm font-medium text-black/50">
              {transactionsError}
            </p>
            <button
              type="button"
              onClick={loadTransactions}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-black/5"
            >
              <Icon icon="bx:refresh" aria-hidden="true" className="h-4 w-4" />
              Coba Lagi
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-thin-purple">
              <Icon
                icon="bx:search"
                aria-hidden="true"
                className="h-5 w-5 text-primary"
              />
            </div>
            <p className="mt-4 text-sm font-semibold text-black">
              Transaksi tidak ditemukan
            </p>
            <p className="mt-1 text-sm font-medium text-black/50">
              Coba ubah kata kunci pencarian atau filter yang dipilih.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-black/5"
            >
              <Icon
                icon="bx:refresh"
                aria-hidden="true"
                className="h-4 w-4"
              />
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-black/[0.015]">
                    <th scope="col" className={thClass}>
                      Kode Transaksi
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
                      <td className={tdClass}>
                        <JenisBadge jenis={transaction.jenis} />
                      </td>
                      <td className={`${tdClass} text-black/70`}>
                        {formatTanggal(transaction.tanggal)}
                      </td>
                      <td className={`${tdClass} text-black/70`}>
                        {transaction.metode}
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
                          onClick={() => setDetailTarget(transaction)}
                          aria-label={`Lihat detail transaksi ${transaction.id}`}
                          title={`Lihat detail transaksi ${transaction.id}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary hover:text-primary"
                        >
                          <Icon icon="bx:show" className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-black/10 px-5 py-3.5 sm:flex-row">
              <p className="text-[13px] font-medium text-black/50">
                Menampilkan {startIndex + 1}-
                {Math.min(startIndex + PER_PAGE, rows.length)} dari {rows.length}{" "}
                transaksi
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={currentPage === 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="bx:chevron-left" className="h-4 w-4" />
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
                        : "border border-black/10 text-black/60 hover:border-primary hover:text-primary"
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="bx:chevron-right" className="h-4 w-4" />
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
