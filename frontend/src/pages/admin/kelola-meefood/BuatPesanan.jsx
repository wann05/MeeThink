import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useMeeFood } from "../../../context/useMeeFood.js";
import { useAuth } from "../../../context/authContext.js";
import {
  calculateOrderTotal,
  formatRupiah,
} from "../../../data/meeFood.js";
import {
  fieldClass,
  MenuImage,
} from "../../../components/admin/meeFood/ui.jsx";
import Badge from "../../../components/Badges.jsx";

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
      className={`cursor-pointer rounded-xl border bg-white p-3 transition-colors ${
        jumlah > 0
          ? "border-primary/40 bg-primary/[0.02]"
          : "border-black/10 hover:border-primary/30"
      }`}
    >
      <MenuImage menu={menu} className="h-28 w-full rounded-lg" />
      <div className="mt-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 truncate text-[13px] font-semibold text-black">
            {menu.nama}
          </p>
          <p className="m-0 mt-1 text-[12px] font-semibold text-primary">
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
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/15 text-black/60 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:minus" className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-[13px] font-bold text-black">
              {jumlah}
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onIncrease();
              }}
              aria-label={`Tambah ${menu.nama}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-black/15 text-black/60 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:plus" className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
      {jumlah === 0 && (
        <p className="m-0 mt-2 text-[11px] font-medium text-black/40">
          Tekan untuk memilih
        </p>
      )}
    </div>
  );
}

export default function BuatPesanan() {
  const { menus } = useMeeFood();
  const { authFetch } = useAuth();
  const navigate = useNavigate();

  const [namaPemesan, setNamaPemesan] = useState("");
  const [meja, setMeja] = useState("");
  const [quantities, setQuantities] = useState({});
  const [metodePembayaran, setMetodePembayaran] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const increase = (menuId) => {
    setQuantities((current) => ({
      ...current,
      [menuId]: (current[menuId] ?? 0) + 1,
    }));
    clearError("items");
  };

  const decrease = (menuId) => {
    setQuantities((current) => {
      const next = { ...current };
      const value = (next[menuId] ?? 0) - 1;
      if (value <= 0) delete next[menuId];
      else next[menuId] = value;
      return next;
    });
  };

  const selectMenu = (menuId) => {
    setQuantities((current) => {
      if (current[menuId]) return current;
      return { ...current, [menuId]: 1 };
    });
    clearError("items");
  };

  const selectedItems = menus
    .filter((menu) => (quantities[menu.id] ?? 0) > 0)
    .map((menu) => ({
      menuId: menu.id,
      nama: menu.nama,
      harga: menu.harga,
      jumlah: quantities[menu.id],
    }));
  const subtotal = calculateOrderTotal(selectedItems);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {};

    if (!namaPemesan.trim()) {
      nextErrors.nama = "Nama pemesan wajib diisi.";
    }
    if (!meja.trim()) {
      nextErrors.meja = "Nomor meja atau ruangan wajib diisi.";
    }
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
      await authFetch("/admin/meefood/orders", {
        method: "POST",
        body: {
          namaPemesan: namaPemesan.trim(),
          meja: meja.trim(),
          metodePembayaran,
          items: selectedItems.map((item) => ({
            menuId: item.menuId,
            jumlah: item.jumlah,
          })),
        },
      });
      navigate("/admin/kelola-mee-food");
    } catch (err) {
      setErrors({ submit: err?.message || "Gagal membuat pesanan." });
      setSubmitting(false);
    }
  };

  const renderMenuSection = (title, kategori) => {
    const options = menus.filter((menu) => menu.kategori === kategori);
    return (
      <section className="mt-6">
        <div className="mb-3 flex items-center gap-2">
          <h3 className="m-0 text-base font-bold text-black">{title}</h3>
          <Badge
            colorClass="bg-black/[0.04] text-black/50"
            className="px-2 py-0.5 text-[11px]"
          >
            {options.length} menu
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {options.map((menu) => (
            <MenuOptionCard
              key={menu.id}
              menu={menu}
              jumlah={quantities[menu.id] ?? 0}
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
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate("/admin/kelola-mee-food")}
            aria-label="Kembali ke Kelola Mee Food"
            title="Kembali"
            className="group inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition-all hover:bg-black/5 active:scale-95 active:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20"
          >
            <Icon
              icon="famicons:chevron-back"
              className="h-6 w-6 transition-transform group-hover:-translate-x-0.5"
            />
          </button>
          <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
            Buat Pesanan
          </h2>
        </div>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Buat pesanan Mee Food baru untuk pemesan di meeThink
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {renderMenuSection("Makanan", "Makanan")}
        {renderMenuSection("Minuman", "Minuman")}

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="flex flex-col gap-5">
            <div className="rounded-xl border border-black/10 bg-white p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nama-pemesan"
                    className="mb-1.5 block text-[13px] font-semibold text-black"
                  >
                    Nama Pemesan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="nama-pemesan"
                    type="text"
                    value={namaPemesan}
                    onChange={(event) => {
                      setNamaPemesan(event.target.value);
                      clearError("nama");
                    }}
                    placeholder="cth. Nadia Putri"
                    className={fieldClass}
                  />
                  {errors.nama && (
                    <p className="mt-1 text-[12px] font-medium text-red-600">
                      {errors.nama}
                    </p>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="nomor-meja"
                    className="mb-1.5 block text-[13px] font-semibold text-black"
                  >
                    Nomor Meja/Ruangan <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="nomor-meja"
                    type="text"
                    value={meja}
                    onChange={(event) => {
                      setMeja(event.target.value);
                      clearError("meja");
                    }}
                    placeholder="cth. Meja 12 atau Meeting Room A"
                    className={fieldClass}
                  />
                  {errors.meja && (
                    <p className="mt-1 text-[12px] font-medium text-red-600">
                      {errors.meja}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col rounded-xl border border-black/10 bg-white">
              <div className="flex-1 px-5 py-5 sm:px-6">
              <h3 className="m-0 text-[15px] font-bold text-black">
                Ringkasan Pesanan
              </h3>
              {selectedItems.length === 0 ? (
                <p className="mt-4 text-[13px] font-medium text-black/40">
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
                        <p className="m-0 text-[13px] font-semibold text-black">
                          {item.nama}
                        </p>
                        <p className="m-0 mt-0.5 text-[12px] font-medium text-black/50">
                          {item.jumlah} x {formatRupiah(item.harga)}
                        </p>
                      </div>
                      <p className="m-0 whitespace-nowrap text-[13px] font-semibold text-black">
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
                <span className="text-[13px] font-semibold text-black/60">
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
                      <span className="block text-[13px] font-bold">
                        {method.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] font-medium leading-[1.5] text-black/50">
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
  );
}
