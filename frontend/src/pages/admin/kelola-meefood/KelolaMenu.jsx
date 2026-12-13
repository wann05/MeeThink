import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useMeeFood } from "../../../context/useMeeFood.js";
import { urlGambarDrive, tanganiErrorGambar } from "../../../utils/urlGambar.js";
import {
  formatRupiah,
  KATEGORI_MENU_OPTIONS,
  STATUS_MENU_OPTIONS,
} from "../../../data/meeFood.js";
import {
  AdminModal,
  fieldClass,
  FilterSelect,
  MenuImage,
  MenuStatusBadge,
  tdClass,
  thClass,
} from "../../../components/admin/meeFood/ui.jsx";

const ACTION_MENU_WIDTH = 168;
const ACTION_MENU_HEIGHT = 92;

function MenuActionsMenu({ menu, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    const rect = buttonRef.current.getBoundingClientRect();
    const left = Math.min(
      Math.max(8, rect.right - ACTION_MENU_WIDTH),
      window.innerWidth - ACTION_MENU_WIDTH - 8,
    );
    const openUp =
      window.innerHeight - rect.bottom < ACTION_MENU_HEIGHT + 12;

    setPosition({
      top: openUp
        ? Math.max(8, rect.top - ACTION_MENU_HEIGHT - 6)
        : rect.bottom + 6,
      left,
    });
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return undefined;

    const handleClose = () => setOpen(false);
    const handleOutside = (event) => {
      if (containerRef.current?.contains(event.target)) return;
      handleClose();
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleClose);
    window.addEventListener("scroll", handleClose, true);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleClose);
      window.removeEventListener("scroll", handleClose, true);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu aksi ${menu.nama}`}
        title={`Menu aksi ${menu.nama}`}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
          open
            ? "border-primary/30 bg-primary/5 text-primary"
            : "border-black/10 text-black/50 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
        }`}
      >
        <Icon icon="lucide:more-vertical" className="h-4 w-4" />
      </button>

      {open && (
        <div
          role="menu"
          style={{
            top: position.top,
            left: position.left,
            width: ACTION_MENU_WIDTH,
          }}
          className="fixed z-50 overflow-hidden rounded-lg border border-black/10 bg-white py-1 shadow-md"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-medium text-black/70 transition-colors hover:bg-black/5"
          >
            <Icon icon="lucide:pencil" className="h-4 w-4 text-black/40" />
            Edit Menu
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] font-semibold text-red-500 transition-colors hover:bg-red-50"
          >
            <Icon icon="lucide:trash-2" className="h-4 w-4" />
            Hapus Menu
          </button>
        </div>
      )}
    </div>
  );
}

function MenuFormModal({ menu, onSubmit, onClose }) {
  const [nama, setNama] = useState(menu?.nama ?? "");
  const [kategori, setKategori] = useState(menu?.kategori ?? "Makanan");
  const [harga, setHarga] = useState(menu ? String(menu.harga) : "");
  const [status, setStatus] = useState(menu?.status ?? "Tersedia");
  const [foto, setFoto] = useState(menu?.foto ?? "");
  const [fotoFile, setFotoFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const fileInputRef = useRef(null);

  const clearError = (field) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({
        ...current,
        foto: "File harus berupa gambar.",
      }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((current) => ({
        ...current,
        foto: "Ukuran foto maksimal 2 MB.",
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFoto(typeof reader.result === "string" ? reader.result : "");
      setFotoFile(file);
      clearError("foto");
    };
    reader.onerror = () => {
      setFotoFile(null);
      setErrors((current) => ({
        ...current,
        foto: "Foto gagal dimuat. Silakan coba lagi.",
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!nama.trim()) nextErrors.nama = "Nama menu wajib diisi.";
    const hargaNumber = Number(harga);
    if (!harga.trim()) {
      nextErrors.harga = "Harga menu wajib diisi.";
    } else if (!Number.isFinite(hargaNumber) || hargaNumber <= 0) {
      nextErrors.harga = "Harga harus berupa angka lebih dari 0.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitError("");
    setSubmitting(true);

    try {
      await onSubmit({
        nama: nama.trim(),
        kategori,
        harga: hargaNumber,
        status,
        foto,
        fotoFile,
      });
    } catch (err) {
      setSubmitError(err?.message || "Gagal menyimpan menu.");
      setSubmitting(false);
    }
  };

  return (
    <AdminModal
      open
      title={menu ? "Edit Menu" : "Tambah Menu"}
      description={
        menu
          ? "Perbarui informasi menu Mee Food."
          : "Tambahkan menu baru ke daftar Mee Food."
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="menu-nama"
                className="mb-1.5 block text-[13px] font-semibold text-black"
              >
                Nama Menu <span className="text-red-500">*</span>
              </label>
              <input
                id="menu-nama"
                type="text"
                value={nama}
                onChange={(event) => {
                  setNama(event.target.value);
                  clearError("nama");
                }}
                placeholder="cth. Nasi Goreng"
                className={fieldClass}
              />
              {errors.nama && (
                <p className="mt-1 text-[12px] font-medium text-red-600">
                  {errors.nama}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-black">
                Kategori <span className="text-red-500">*</span>
              </label>
              <FilterSelect
                value={kategori}
                onChange={setKategori}
                label="Kategori menu"
                className="w-full"
              >
                {KATEGORI_MENU_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </FilterSelect>
            </div>

            <div>
              <label
                htmlFor="menu-harga"
                className="mb-1.5 block text-[13px] font-semibold text-black"
              >
                Harga <span className="text-red-500">*</span>
              </label>
              <input
                id="menu-harga"
                type="text"
                inputMode="numeric"
                value={harga}
                onChange={(event) => {
                  setHarga(event.target.value.replace(/[^\d]/g, ""));
                  clearError("harga");
                }}
                placeholder="cth. 25000"
                className={fieldClass}
              />
              {errors.harga && (
                <p className="mt-1 text-[12px] font-medium text-red-600">
                  {errors.harga}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-[13px] font-semibold text-black">
                Status Menu <span className="text-red-500">*</span>
              </label>
              <FilterSelect
                value={status}
                onChange={setStatus}
                label="Status menu"
                className="w-full sm:w-52"
              >
                {STATUS_MENU_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </FilterSelect>
            </div>

            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-[13px] font-semibold text-black">
                Foto Menu
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={foto ? "Ganti foto menu" : "Unggah foto menu"}
                  className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-dashed border-black/15 bg-black/[0.015] text-black/40 transition-colors hover:border-primary/40 hover:text-primary"
                >
                  {foto ? (
                    <img
                      src={urlGambarDrive(foto)}
                      alt="Pratinjau foto menu"
                      onError={tanganiErrorGambar}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex flex-col items-center gap-1 text-[11px] font-semibold">
                      <Icon icon="lucide:image-plus" className="h-5 w-5" />
                      Unggah
                    </span>
                  )}
                </button>

                <div className="flex flex-col gap-1.5">
                  {foto ? (
                    <>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 self-start rounded-lg border border-black/15 px-3 py-1.5 text-[12px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
                      >
                        <Icon icon="lucide:refresh-cw" className="h-3.5 w-3.5" />
                        Ganti Foto
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setFoto("");
                          setFotoFile(null);
                          clearError("foto");
                        }}
                        className="inline-flex items-center gap-1.5 self-start rounded-lg px-1 py-1 text-[12px] font-semibold text-red-500 transition-colors hover:text-red-600"
                      >
                        <Icon icon="lucide:trash-2" className="h-3.5 w-3.5" />
                        Hapus Foto
                      </button>
                    </>
                  ) : (
                    <p className="max-w-[220px] text-[12px] font-medium leading-[1.5] text-black/50">
                      Format JPG, PNG, atau WEBP. Ukuran maksimal 2 MB.
                    </p>
                  )}
                  {errors.foto && (
                    <p className="text-[12px] font-medium text-red-600">
                      {errors.foto}
                    </p>
                  )}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {submitError && (
            <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[12px] font-medium text-red-600">
              {submitError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-black/10 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-black/25 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Menyimpan..." : "Simpan"}
          </button>
        </div>
      </form>
    </AdminModal>
  );
}

export default function KelolaMenu() {
  const {
    menus,
    menusLoading,
    menusError,
    refreshMenus,
    addMenu,
    updateMenu,
    deleteMenu,
  } = useMeeFood();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua Status");
  const [formOpen, setFormOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return menus.filter((menu) => {
      const matchSearch = !query || menu.nama.toLowerCase().includes(query);
      const matchKategori = kategori === "Semua" || menu.kategori === kategori;
      const matchStatus = status === "Semua Status" || menu.status === status;
      return matchSearch && matchKategori && matchStatus;
    });
  }, [menus, search, kategori, status]);

  const filtersActive =
    search.trim() !== "" ||
    kategori !== "Semua" ||
    status !== "Semua Status";

  const resetFilters = () => {
    setSearch("");
    setKategori("Semua");
    setStatus("Semua Status");
  };

  const openCreate = () => {
    setEditingMenu(null);
    setFormOpen(true);
  };

  const openEdit = (menu) => {
    setEditingMenu(menu);
    setFormOpen(true);
  };

  const openDelete = (menu) => {
    setDeleteTarget(menu);
    setDeleteError("");
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingMenu(null);
  };

  const closeDelete = () => {
    if (deleting) return;
    setDeleteTarget(null);
    setDeleteError("");
  };

  const handleSave = async (data) => {
    if (editingMenu) {
      await updateMenu(editingMenu.id, data);
    } else {
      await addMenu(data);
    }
    closeForm();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setDeleteError("");

    try {
      await deleteMenu(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(err?.message || "Gagal menghapus menu.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/admin/kelola-mee-food")}
              aria-label="Kembali ke Kelola Mee Food"
              title="Kembali"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
            >
              <Icon icon="lucide:arrow-left" className="h-4 w-4" />
            </button>
            <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
              Kelola Menu
            </h2>
          </div>
          <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
            Kelola daftar makanan dan minuman meeThink
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
        >
          <Icon icon="lucide:plus" className="h-4 w-4" />
          Tambah Menu
        </button>
      </div>

      <section className="rounded-xl border border-black/10 bg-white">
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
              placeholder="Cari nama menu..."
              aria-label="Cari nama menu"
              className={`${fieldClass} pl-9`}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <FilterSelect
              value={kategori}
              onChange={setKategori}
              label="Filter kategori menu"
              className="w-full sm:w-44"
            >
              <option value="Semua">Semua</option>
              {KATEGORI_MENU_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </FilterSelect>

            <FilterSelect
              value={status}
              onChange={setStatus}
              label="Filter status menu"
              className="w-full sm:w-48"
            >
              <option value="Semua Status">Semua Status</option>
              {STATUS_MENU_OPTIONS.map((option) => (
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

        {menusLoading ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Icon
              icon="lucide:loader-2"
              className="h-6 w-6 animate-spin text-primary"
            />
            <p className="mt-4 text-[15px] font-semibold text-black">
              Memuat menu
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              Mengambil daftar menu dari database.
            </p>
          </div>
        ) : menusError ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <Icon
                icon="lucide:alert-circle"
                className="h-6 w-6 text-red-500"
              />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Gagal memuat menu
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              {menusError}
            </p>
            <button
              type="button"
              onClick={refreshMenus}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:refresh-cw" className="h-3.5 w-3.5" />
              Coba Lagi
            </button>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.03]">
              <Icon
                icon={menus.length === 0 ? "lucide:utensils" : "lucide:search-x"}
                className="h-6 w-6 text-black/30"
              />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              {menus.length === 0 ? "Belum ada menu" : "Menu tidak ditemukan"}
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              {menus.length === 0
                ? "Tambahkan menu pertama untuk mulai mengelola Mee Food."
                : "Coba ubah kata kunci pencarian atau filter yang dipilih."}
            </p>
            <button
              type="button"
              onClick={menus.length === 0 ? openCreate : resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon
                icon={
                  menus.length === 0 ? "lucide:plus" : "lucide:rotate-ccw"
                }
                className="h-3.5 w-3.5"
              />
              {menus.length === 0 ? "Tambah Menu" : "Reset Filter"}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse">
              <thead>
                <tr className="border-b border-black/10 bg-black/[0.015]">
                  <th scope="col" className={thClass}>
                    Menu
                  </th>
                  <th scope="col" className={thClass}>
                    Kategori
                  </th>
                  <th scope="col" className={thClass}>
                    Harga
                  </th>
                  <th scope="col" className={thClass}>
                    Status
                  </th>
                  <th scope="col" className={`${thClass} text-right`}>
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((menu) => (
                  <tr
                    key={menu.id}
                    className="border-b border-black/10 last:border-0"
                  >
                    <td className={tdClass}>
                      <div className="flex items-center gap-3">
                        <MenuImage menu={menu} />
                        <div className="min-w-0 max-w-[280px]">
                          <p className="truncate font-semibold">{menu.nama}</p>
                        </div>
                      </div>
                    </td>
                    <td className={tdClass}>
                      <span className="inline-flex items-center rounded-full bg-black/[0.04] px-2.5 py-1 text-[11px] font-semibold text-black/60">
                        {menu.kategori}
                      </span>
                    </td>
                    <td className={tdClass}>{formatRupiah(menu.harga)}</td>
                    <td className={tdClass}>
                      <MenuStatusBadge status={menu.status} />
                    </td>
                    <td className={`${tdClass} text-right`}>
                      <MenuActionsMenu
                        menu={menu}
                        onEdit={() => openEdit(menu)}
                        onDelete={() => openDelete(menu)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formOpen && (
        <MenuFormModal
          key={editingMenu?.id ?? "new"}
          menu={editingMenu}
          onSubmit={handleSave}
          onClose={closeForm}
        />
      )}

      {deleteTarget && (
        <AdminModal
          open
          title="Hapus Menu"
          onClose={closeDelete}
          width="max-w-sm"
        >
          <div className="px-5 py-5 sm:px-6">
            <p className="m-0 text-sm font-medium leading-[1.6] text-black/60">
              Yakin ingin menghapus menu{" "}
              <span className="font-semibold text-black">
                {deleteTarget.nama}
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
            {deleteError && (
              <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] font-medium text-red-600">
                {deleteError}
              </p>
            )}
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-black/10 px-5 py-4 sm:px-6">
            <button
              type="button"
              onClick={closeDelete}
              disabled={deleting}
              className="rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:border-black/25 hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleting ? "Menghapus..." : "Hapus"}
            </button>
          </div>
        </AdminModal>
      )}
    </section>
  );
}
