import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";
import { urlGambarDrive, tanganiErrorGambar } from "../../utils/urlGambar.js";
import DropdownSelect from "../../components/cummon/DropdownSelect.jsx";
import {
  usePopupTransition,
  useRetainedValue,
} from "../../utils/usePopupTransition.js";

const STATUS_OPTIONS = [
  { value: "tersedia", label: "Tersedia" },
  { value: "tidak_tersedia", label: "Tidak Tersedia" },
  { value: "dalam_perbaikan", label: "Dalam Perbaikan" },
];

const FASILITAS_WAJIB_NAMES = [
  "free wi-fi",
  "ac",
  "stopkontak",
  "free air mineral",
];

const PER_PAGE = 10;

const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";
const fieldClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black placeholder:font-normal placeholder:text-black/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const selectClass = `${fieldClass} cursor-pointer appearance-none pr-9`;
const compactSelectClass =
  "w-full cursor-pointer rounded-lg border border-black/15 bg-white px-3 py-1.5 text-left text-[12px] font-semibold text-black focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const labelClass = "mb-1.5 block text-[13px] font-semibold text-black/70";

function normalisasiTeks(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function formatPrice(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function parseRupiahInput(value) {
  const digit = String(value ?? "").replace(/[^\d]/g, "");
  return digit ? Number(digit) : 0;
}

function capacityLabel(room) {
  return `${Number(room.capacityMax || 0)} orang`;
}

function iconFasilitas(fasilitas) {
  if (fasilitas.icon?.includes(":")) return fasilitas.icon;

  const nama = normalisasiTeks(fasilitas.name);
  if (nama.includes("wi-fi") || nama.includes("wifi")) return "lucide:wifi";
  if (nama === "ac" || nama.includes("pendingin")) return "lucide:snowflake";
  if (nama.includes("stopkontak")) return "lucide:plug-zap";
  if (nama.includes("mineral") || nama.includes("air")) return "lucide:cup-soda";
  return "lucide:sparkles";
}

function normalisasiOpsi(rows) {
  return (Array.isArray(rows) ? rows : []).map((item) => ({
    id: String(item.id),
    name: item.name ?? item.jenis ?? "",
    icon: item.icon ?? null,
  }));
}

function mapRuangan(item) {
  const photos = Array.isArray(item?.photos) ? item.photos : [];
  const fasilitas = Array.isArray(item?.fasilitas) ? item.fasilitas : [];

  return {
    id: String(item.id),
    name: item.name || "",
    caption: item.caption || "",
    description: item.description || "",
    categoryId: item.category_id ? String(item.category_id) : "",
    categoryName: item.category_name || "",
    jenisId: item.jenis_id ? String(item.jenis_id) : "",
    jenisName: item.jenis_name || "",
    capacityMax: Number(item.capacity_max) || 0,
    price: Number(item.price_per_hour) || 0,
    status: item.status || "tersedia",
    fasilitas: fasilitas.map((fasilitasItem) => ({
      id: String(fasilitasItem.id),
      name: fasilitasItem.name || "",
      icon: fasilitasItem.icon || null,
    })),
    fasilitasIds: fasilitas.map((fasilitasItem) => String(fasilitasItem.id)),
    photos: photos
      .slice()
      .sort((a, b) => Number(a.position) - Number(b.position))
      .map((photo) => photo.url)
      .filter(Boolean),
  };
}

function StatusSelect({
  value,
  onChange,
  roomName,
  compact = false,
  disabled = false,
}) {
  return (
    <DropdownSelect
      value={value}
      onChange={onChange}
      label={`Ubah status ${roomName || "ruangan"}`}
      disabled={disabled}
      className={compact ? "w-[150px]" : ""}
      triggerClassName={compact ? compactSelectClass : selectClass}
    >
      {STATUS_OPTIONS.map((status) => (
        <option key={status.value} value={status.value}>
          {status.label}
        </option>
      ))}
    </DropdownSelect>
  );
}

function AdminModal({ open, title, description, onClose, children }) {
  const { mounted, visible } = usePopupTransition(open);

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

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 transition-opacity duration-200 sm:items-center sm:p-6 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`my-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-black/10 bg-white transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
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

function RoomForm({
  initialRoom,
  kategoriOptions,
  jenisOptions,
  fasilitasOptions,
  fasilitasWajibIds,
  onSubmit,
  onCancel,
  loading,
}) {
  const isEdit = Boolean(initialRoom);
  const [form, setForm] = useState(() => ({
    name: initialRoom?.name || "",
    categoryId: initialRoom?.categoryId || kategoriOptions[0]?.id || "",
    jenisId: initialRoom?.jenisId || "",
    capacityMax: initialRoom?.capacityMax ? String(initialRoom.capacityMax) : "",
    price: initialRoom?.price ? String(initialRoom.price) : "",
    caption: initialRoom?.caption || "",
    description: initialRoom?.description || "",
    status: initialRoom?.status || "tersedia",
    fasilitas: Array.isArray(initialRoom?.fasilitasIds)
      ? [...initialRoom.fasilitasIds]
      : [],
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const submitLockRef = useRef(false);
  const [photoSlots, setPhotoSlots] = useState(() => {
    const photos = Array.isArray(initialRoom?.photos)
      ? initialRoom.photos.slice(0, 3)
      : [];
    while (photos.length < 3) photos.push("");
    return photos.map((url) => ({
      url: url || "",
      file: null,
      previewUrl: "",
      loadError: false,
    }));
  });
  const previewUrlsRef = useRef(new Set());

  useEffect(
    () => () => {
      previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrlsRef.current.clear();
    },
    [],
  );

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
    if (formError) setFormError("");
  };

  const handleCategoryChange = (categoryId) => {
    setForm((current) => ({
      ...current,
      categoryId,
      jenisId:
        current.categoryId === categoryId ? current.jenisId : "",
    }));
    setErrors((current) => {
      const next = { ...current };
      delete next.categoryId;
      delete next.jenisId;
      return next;
    });
  };

  const toggleFasilitas = (id) => {
    if (fasilitasWajibIds.includes(id)) return;
    setForm((current) => ({
      ...current,
      fasilitas: current.fasilitas.includes(id)
        ? current.fasilitas.filter((item) => item !== id)
        : [...current.fasilitas, id],
    }));
  };

  const lepaskanPreview = (slot) => {
    if (!slot?.previewUrl) return;
    URL.revokeObjectURL(slot.previewUrl);
    previewUrlsRef.current.delete(slot.previewUrl);
  };

  const handlePhoto = (event, index) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Format foto harus JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setFormError("");
    lepaskanPreview(photoSlots[index]);

    const previewUrl = URL.createObjectURL(file);
    previewUrlsRef.current.add(previewUrl);

    setPhotoSlots((current) => {
      const next = [...current];
      next[index] = { url: previewUrl, file, previewUrl, loadError: false };
      return next;
    });
  };

  const removePhoto = (index) => {
    lepaskanPreview(photoSlots[index]);
    setPhotoSlots((current) => {
      const next = [...current];
      next[index] = {
        url: "",
        file: null,
        previewUrl: "",
        loadError: false,
      };
      return next;
    });
  };

  const tandaiPreviewGagal = (index) => {
    setPhotoSlots((current) =>
      current.map((slot, slotIndex) =>
        slotIndex === index ? { ...slot, loadError: true } : slot,
      ),
    );
  };

  const tandaiPreviewBerhasil = (index) => {
    setPhotoSlots((current) =>
      current.map((slot, slotIndex) =>
        slotIndex === index && slot.loadError
          ? { ...slot, loadError: false }
          : slot,
      ),
    );
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Nama ruangan wajib diisi.";
    if (!form.categoryId) next.categoryId = "Kategori wajib dipilih.";
    if (!form.jenisId) next.jenisId = "Jenis ruangan wajib dipilih.";
    if (!form.description.trim()) {
      next.description = "Deskripsi wajib diisi.";
    }

    const capacityMax = Number(form.capacityMax);
    if (
      !String(form.capacityMax).trim() ||
      !Number.isInteger(capacityMax) ||
      capacityMax < 1
    ) {
      next.capacityMax = "Kapasitas maksimum minimal 1.";
    }

    const harga = parseRupiahInput(form.price);
    if (!String(form.price).trim() || harga <= 0) {
      next.price = "Harga per jam wajib diisi.";
    }

    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || submitLockRef.current) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setFormError("");
    const formData = new FormData();
    formData.append("name", form.name.trim());
    formData.append("category_id", form.categoryId);
    formData.append("jenis_id", form.jenisId);
    formData.append("caption", form.caption.trim());
    formData.append("description", form.description.trim());
    formData.append("capacity_max", String(Number(form.capacityMax)));
    formData.append("price_per_hour", String(parseRupiahInput(form.price)));
    formData.append("status", form.status);
    formData.append(
      "fasilitas",
      JSON.stringify([
        ...new Set([...form.fasilitas, ...fasilitasWajibIds].map(String)),
      ]),
    );

    for (let index = 0; index < 3; index += 1) {
      const slot = photoSlots[index];
      if (slot.file) {
        formData.append(`foto_${index}`, slot.file, slot.file.name);
        formData.append(`existing_photo_${index}`, "");
      } else {
        formData.append(`existing_photo_${index}`, slot.url || "");
      }
    }

    submitLockRef.current = true;
    try {
      await onSubmit(formData);
    } catch (err) {
      submitLockRef.current = false;
      setFormError(err.message || "Gagal menyimpan ruangan.");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        {formError && (
          <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/[0.04] px-3.5 py-3 text-[13px] font-medium leading-[1.5] text-red-600">
            <Icon
              icon="lucide:alert-circle"
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <p>{formError}</p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ruangan-nama" className={labelClass}>
              Nama Ruangan <span className="text-red-500">*</span>
            </label>
            <input
              id="ruangan-nama"
              type="text"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              placeholder="Contoh: Meeting Room A"
              className={fieldClass}
            />
            {errors.name && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ruangan-kategori" className={labelClass}>
              Kategori Ruangan <span className="text-red-500">*</span>
            </label>
            <DropdownSelect
              id="ruangan-kategori"
              value={form.categoryId}
              onChange={handleCategoryChange}
              label="Kategori Ruangan"
              triggerClassName={selectClass}
            >
              <option value="">Pilih kategori</option>
              {kategoriOptions.map((kategori) => (
                <option key={kategori.id} value={kategori.id}>
                  {kategori.name}
                </option>
              ))}
            </DropdownSelect>
            {errors.categoryId && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.categoryId}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ruangan-jenis" className={labelClass}>
              Jenis Ruangan <span className="text-red-500">*</span>
            </label>
            <DropdownSelect
              id="ruangan-jenis"
              value={form.jenisId}
              onChange={(value) => setField("jenisId", value)}
              label="Jenis Ruangan"
              triggerClassName={selectClass}
            >
              <option value="">Pilih jenis</option>
              {jenisOptions.map((jenis) => (
                <option key={jenis.id} value={jenis.id}>
                  {jenis.name}
                </option>
              ))}
            </DropdownSelect>
            {errors.jenisId && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.jenisId}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="ruangan-caption" className={labelClass}>
            Caption Ruangan
          </label>
          <input
            id="ruangan-caption"
            type="text"
            maxLength={255}
            value={form.caption}
            onChange={(event) => setField("caption", event.target.value)}
            placeholder="Contoh: Ruang tenang untuk fokus belajar dan bekerja"
            className={fieldClass}
          />
          <p className="mt-1 text-[12px] font-medium text-black/40">
            Kalimat pendek yang tampil di bawah nama ruangan pada daftar
            ruangan dan halaman detail.
          </p>
        </div>

        <div className="mt-4">
          <label htmlFor="ruangan-deskripsi" className={labelClass}>
            Deskripsi Ruangan <span className="text-red-500">*</span>
          </label>
          <textarea
            id="ruangan-deskripsi"
            rows={3}
            value={form.description}
            onChange={(event) => setField("description", event.target.value)}
            placeholder="Jelaskan suasana dan keunggulan ruangan ini..."
            className={`${fieldClass} resize-none leading-[1.5]`}
          />
          {errors.description && (
            <p className="mt-1 text-[12px] font-medium text-red-500">
              {errors.description}
            </p>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ruangan-kapasitas-max" className={labelClass}>
              Kapasitas Max <span className="text-red-500">*</span>
            </label>
            <input
              id="ruangan-kapasitas-max"
              type="number"
              min="1"
              value={form.capacityMax}
              onChange={(event) => setField("capacityMax", event.target.value)}
              placeholder="4"
              className={`${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
            />
            {errors.capacityMax && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.capacityMax}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ruangan-harga" className={labelClass}>
              Harga / Jam <span className="text-red-500">*</span>
            </label>
            <input
              id="ruangan-harga"
              type="number"
              min="1"
              value={form.price}
              onChange={(event) => setField("price", event.target.value)}
              placeholder="100000"
              className={`${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
            />
            {errors.price && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.price}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ruangan-status" className={labelClass}>
              Status Ketersediaan
            </label>
            <DropdownSelect
              id="ruangan-status"
              value={form.status}
              onChange={(value) => setField("status", value)}
              label="Status Ketersediaan"
              triggerClassName={selectClass}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </DropdownSelect>
          </div>
        </div>

        <div className="mt-4">
          <p className={labelClass}>Fasilitas Ruangan</p>
          <div className="grid grid-cols-1 gap-2 rounded-lg border border-black/10 p-3 sm:grid-cols-2">
            {fasilitasOptions.length === 0 ? (
              <p className="text-[13px] font-medium text-black/40">
                Belum ada data fasilitas.
              </p>
            ) : (
              fasilitasOptions.map((fasilitas) => {
                const wajib = fasilitasWajibIds.includes(fasilitas.id);
                const checked =
                  wajib || form.fasilitas.includes(fasilitas.id);

                return (
                  <label
                    key={fasilitas.id}
                    className={`flex items-center gap-2.5 text-[13px] font-medium text-black/70 ${
                      wajib ? "cursor-not-allowed" : "cursor-pointer"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={wajib}
                      onChange={() => toggleFasilitas(fasilitas.id)}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        checked
                          ? "border-primary bg-primary text-white"
                          : "border-black/20 bg-white"
                      }`}
                    >
                      {checked && (
                        <Icon icon="lucide:check" className="h-3.5 w-3.5" />
                      )}
                    </span>
                    <Icon
                      icon={iconFasilitas(fasilitas)}
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-black/40"
                    />
                    <span className="flex-1">{fasilitas.name}</span>
                    {wajib && (
                      <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                        Wajib
                      </span>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className={labelClass}>Foto Ruangan</p>
          <div className="grid grid-cols-3 gap-3">
            {photoSlots.map((slot, index) => (
              <div key={index} className="relative">
                {slot.url ? (
                  <>
                    <img
                      src={urlGambarDrive(slot.url)}
                      alt={`Foto ${index + 1} ruangan`}
                      onError={() => tandaiPreviewGagal(index)}
                      onLoad={() => tandaiPreviewBerhasil(index)}
                      className="aspect-[4/3] w-full rounded-lg border border-black/10 object-cover"
                    />
                    {slot.loadError && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-white/85 px-2 text-center text-[11px] font-semibold text-red-600">
                        <span className="flex flex-col items-center gap-1">
                          <Icon icon="lucide:image-off" className="h-4 w-4" />
                          Preview gagal dimuat
                        </span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      aria-label={`Hapus foto ${index + 1}`}
                      title={`Hapus foto ${index + 1}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md border border-black/10 bg-white text-red-500 transition-colors hover:bg-red-50"
                    >
                      <Icon icon="lucide:x" className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  <label className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-black/20 bg-black/[0.02] px-2 text-center text-black/40 transition-colors hover:border-primary hover:text-primary">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(event) => handlePhoto(event, index)}
                      disabled={loading}
                      className="sr-only"
                    />
                    <Icon icon="lucide:camera" className="h-5 w-5" />
                    <span className="text-[11px] font-semibold">
                      Foto {index + 1}
                    </span>
                    <span className="text-[10px] font-medium leading-tight">
                      JPG/PNG/WEBP, maks 5 MB
                    </span>
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-black/10 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && (
            <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" />
          )}
          {loading
            ? "Menyimpan..."
            : isEdit
              ? "Simpan Perubahan"
              : "Simpan Ruangan"}
        </button>
      </div>
    </form>
  );
}

function DeleteDialog({ room: roomInput, open = true, loading, onConfirm, onCancel }) {
  const room = useRetainedValue(roomInput);
  if (!room) return null;

  return (
    <AdminModal
      open={open}
      title="Hapus Ruangan"
      description="Tindakan ini tidak dapat dibatalkan."
      onClose={onCancel}
    >
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.04] p-4">
          <Icon
            icon="lucide:alert-triangle"
            aria-hidden="true"
            className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
          />
          <p className="text-[14px] font-medium leading-[1.6] text-black/70">
            Apakah kamu yakin ingin menghapus ruangan{" "}
            <span className="font-bold text-black">{room.name}</span>? Data
            ruangan akan hilang dari daftar.
          </p>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-black/10 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <Icon icon="lucide:loader-2" className="h-4 w-4 animate-spin" />
          ) : (
            <Icon icon="lucide:trash-2" className="h-4 w-4" />
          )}
          Hapus
        </button>
      </div>
    </AdminModal>
  );
}

const ACTION_MENU_WIDTH = 168;
const ACTION_MENU_HEIGHT = 84;

function RoomActionsMenu({ room, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const { mounted, visible } = usePopupTransition(open);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const containerRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const handleOutside = (event) => {
      if (containerRef.current?.contains(event.target)) return;
      setOpen(false);
    };
    const handleClose = () => setOpen(false);

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("resize", handleClose);
    window.addEventListener("scroll", handleClose, true);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("resize", handleClose);
      window.removeEventListener("scroll", handleClose, true);
    };
  }, [open]);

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
      top: openUp ? rect.top - ACTION_MENU_HEIGHT - 6 : rect.bottom + 6,
      left,
    });
    setOpen(true);
  };

  return (
    <div ref={containerRef} className="relative inline-flex">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Menu aksi ${room.name}`}
        title={`Menu aksi ${room.name}`}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
          open
            ? "border-primary/30 bg-primary/5 text-primary"
            : "border-black/10 text-black/50 hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
        }`}
      >
        <Icon icon="lucide:more-vertical" className="h-4 w-4" />
      </button>

      {mounted && (
        <div
          role="menu"
          style={{
            top: position.top,
            left: position.left,
            width: ACTION_MENU_WIDTH,
          }}
          className={`fixed z-50 overflow-hidden rounded-lg border border-black/10 bg-white py-1 shadow-md ${
            visible ? "dropdown-panel-in" : "dropdown-panel-out pointer-events-none"
          }`}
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
            Edit Ruangan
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
            Hapus Ruangan
          </button>
        </div>
      )}
    </div>
  );
}

export default function KelolaRuangan() {
  const { authFetch } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [kategoriOptions, setKategoriOptions] = useState([]);
  const [jenisOptions, setJenisOptions] = useState([]);
  const [fasilitasOptions, setFasilitasOptions] = useState([]);
  const [fasilitasWajibApi, setFasilitasWajibApi] = useState([]);
  const [fasilitasWajibTidakDitemukan, setFasilitasWajibTidakDitemukan] =
    useState([]);
  const [loading, setLoading] = useState(true);
  const [opsiLoading, setOpsiLoading] = useState(true);
  const [roomsError, setRoomsError] = useState("");
  const [opsiError, setOpsiError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("semua");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState(null);

  const loadOpsi = useCallback(async () => {
    setOpsiLoading(true);
    setOpsiError("");
    try {
      const response = await authFetch("/admin/ruangan/opsi");
      const data = response?.data ?? {};
      setKategoriOptions(normalisasiOpsi(data.kategori));
      setJenisOptions(normalisasiOpsi(data.jenis));
      setFasilitasOptions(normalisasiOpsi(data.fasilitas));
      setFasilitasWajibApi(
        Array.isArray(data.fasilitasWajib)
          ? data.fasilitasWajib.map(String)
          : [],
      );
      setFasilitasWajibTidakDitemukan(
        Array.isArray(data.fasilitasWajibTidakDitemukan)
          ? data.fasilitasWajibTidakDitemukan
          : [],
      );
    } catch (err) {
      setOpsiError(err.message || "Gagal memuat opsi ruangan.");
    } finally {
      setOpsiLoading(false);
    }
  }, [authFetch]);

  const loadRooms = useCallback(async () => {
    setLoading(true);
    setRoomsError("");
    try {
      const response = await authFetch("/admin/ruangan");
      const data = Array.isArray(response?.data) ? response.data : [];
      setRooms(data.map(mapRuangan));
    } catch (err) {
      setRoomsError(err.message || "Gagal memuat data ruangan.");
    } finally {
      setLoading(false);
    }
  }, [authFetch]);

  useEffect(() => {
    let aktif = true;

    async function muatAwal() {
      await Promise.resolve();
      if (!aktif) return;
      await Promise.all([loadOpsi(), loadRooms()]);
    }

    muatAwal();

    return () => {
      aktif = false;
    };
  }, [loadOpsi, loadRooms]);

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = setTimeout(() => setFeedback(null), 5000);
    return () => clearTimeout(timer);
  }, [feedback]);

  const fasilitasWajibIds = useMemo(() => {
    if (fasilitasWajibApi.length > 0) {
      return fasilitasWajibApi.map(String);
    }

    return fasilitasOptions
      .filter((fasilitas) =>
        FASILITAS_WAJIB_NAMES.includes(normalisasiTeks(fasilitas.name)),
      )
      .map((fasilitas) => String(fasilitas.id));
  }, [fasilitasWajibApi, fasilitasOptions]);

  const filteredRooms = useMemo(() => {
    const query = normalisasiTeks(search);

    return rooms.filter((room) => {
      const matchSearch =
        !query ||
        normalisasiTeks(
          [
            room.name,
            room.caption,
            room.categoryName,
            room.jenisName,
            room.description,
            ...room.fasilitas.map((fasilitas) => fasilitas.name),
          ].join(" "),
        ).includes(query);
      const matchCategory =
        categoryFilter === "semua" || room.categoryId === categoryFilter;
      const matchStatus =
        statusFilter === "semua" || room.status === statusFilter;

      return matchSearch && matchCategory && matchStatus;
    });
  }, [rooms, search, categoryFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PER_PAGE;
  const visibleRooms = filteredRooms.slice(startIndex, startIndex + PER_PAGE);

  const retainedEditingRoom = useRetainedValue(editingRoom);

  const openAddForm = () => {
    setFormSession((s) => s + 1);
    setEditingRoom(null);
    setFormOpen(true);
  };

  const openEditForm = (room) => {
    setFormSession((s) => s + 1);
    setEditingRoom(room);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setEditingRoom(null);
  };

  const handleSave = async (payload) => {
    if (saving) return;
    setSaving(true);
    try {
      if (editingRoom) {
        await authFetch(`/admin/ruangan/${editingRoom.id}`, {
          method: "PUT",
          body: payload,
        });
        setFeedback({
          type: "success",
          message: "Ruangan berhasil diperbarui.",
        });
      } else {
        await authFetch("/admin/ruangan", {
          method: "POST",
          body: payload,
        });
        setFeedback({
          type: "success",
          message: "Ruangan berhasil ditambahkan.",
        });
      }

      setFormOpen(false);
      setEditingRoom(null);
      await Promise.all([loadRooms(), loadOpsi()]);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await authFetch(`/admin/ruangan/${deleteTarget.id}`, {
        method: "DELETE",
      });
      setFeedback({
        type: "success",
        message: "Ruangan berhasil dihapus.",
      });
      setDeleteTarget(null);
      await Promise.all([loadRooms(), loadOpsi()]);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Gagal menghapus ruangan.",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (roomId, nextStatus) => {
    const previousRooms = rooms;
    setStatusUpdatingId(roomId);
    setRooms((current) =>
      current.map((room) =>
        room.id === roomId ? { ...room, status: nextStatus } : room,
      ),
    );

    try {
      const response = await authFetch(`/admin/ruangan/${roomId}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      if (response?.data) {
        setRooms((current) =>
          current.map((room) =>
            room.id === roomId ? mapRuangan(response.data) : room,
          ),
        );
      }
      setFeedback({
        type: "success",
        message: "Status ruangan berhasil diperbarui.",
      });
    } catch (err) {
      setRooms(previousRooms);
      setFeedback({
        type: "error",
        message: err.message || "Gagal memperbarui status ruangan.",
      });
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("semua");
    setStatusFilter("semua");
    setPage(1);
  };

  const filterSelectClass = `${fieldClass} cursor-pointer appearance-none pr-9`;
  const fetchError = roomsError || opsiError;

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
            Kelola Ruangan
          </h2>
          <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
            Kelola seluruh data ruangan yang tersedia di meeThink
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          disabled={opsiLoading}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon icon="lucide:plus" className="h-4 w-4" />
          Tambah Ruangan
        </button>
      </div>

      {feedback && (
        <div
          className={`mb-4 flex items-start gap-3 rounded-xl border p-4 text-[13px] font-medium leading-[1.5] ${
            feedback.type === "success"
              ? "border-emerald-500/20 bg-emerald-500/[0.04] text-emerald-700"
              : "border-red-500/20 bg-red-500/[0.04] text-red-600"
          }`}
        >
          <Icon
            icon={
              feedback.type === "success"
                ? "lucide:check-circle-2"
                : "lucide:alert-circle"
            }
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <p className="flex-1">{feedback.message}</p>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
          >
            <Icon icon="lucide:x" className="h-4 w-4" />
          </button>
        </div>
      )}

      {fetchError && (
        <div className="mb-4 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/[0.04] p-4 text-[13px] font-medium leading-[1.5] text-red-600 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <Icon
              icon="lucide:alert-circle"
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 shrink-0"
            />
            <p>{fetchError}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              loadOpsi();
              loadRooms();
            }}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-[12px] font-semibold transition-colors hover:bg-red-500/10"
          >
            <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
            Coba Lagi
          </button>
        </div>
      )}

      {fasilitasWajibTidakDitemukan.length > 0 && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4 text-[13px] font-medium leading-[1.5] text-amber-800">
          <Icon
            icon="lucide:alert-triangle"
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          <p>
            Fasilitas wajib belum lengkap di database:{" "}
            <span className="font-bold">
              {fasilitasWajibTidakDitemukan.join(", ")}
            </span>
            . Tambahkan data tersebut agar ruangan bisa disimpan.
          </p>
        </div>
      )}

      <section className="rounded-xl border border-black/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-black/10 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-none lg:flex-1">
            <Icon
              icon="lucide:search"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Cari nama ruangan..."
              aria-label="Cari nama ruangan"
              className={`${fieldClass} pl-9`}
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <DropdownSelect
              value={categoryFilter}
              onChange={(value) => {
                setCategoryFilter(value);
                setPage(1);
              }}
              label="Filter kategori"
              className="w-full sm:w-52"
              triggerClassName={filterSelectClass}
            >
              <option value="semua">Semua Kategori</option>
              {kategoriOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </DropdownSelect>

            <DropdownSelect
              value={statusFilter}
              onChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
              label="Filter status ketersediaan"
              className="w-full sm:w-52"
              triggerClassName={filterSelectClass}
            >
              <option value="semua">Semua Status</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </DropdownSelect>

            <button
              type="button"
              onClick={resetFilters}
              disabled={
                search.trim() === "" &&
                categoryFilter === "semua" &&
                statusFilter === "semua"
              }
              aria-label="Reset filter"
              title="Reset filter"
              className="inline-flex h-[38px] w-[38px] shrink-0 cursor-pointer items-center justify-center self-start rounded-lg border border-black/15 text-black/70 transition-colors hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/15 disabled:hover:text-black/70 sm:self-auto"
            >
              <Icon icon="lucide:rotate-ccw" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Icon
              icon="lucide:loader-circle"
              className="h-7 w-7 animate-spin text-primary"
            />
            <p className="mt-4 text-lg font-semibold text-gray-900">
              Memuat data ruangan...
            </p>
          </div>
        ) : filteredRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.03]">
              <Icon
                icon={rooms.length === 0 ? "lucide:door-open" : "lucide:search-x"}
                className="h-6 w-6 text-black/30"
              />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              {rooms.length === 0
                ? "Belum ada ruangan"
                : "Ruangan tidak ditemukan"}
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              {rooms.length === 0
                ? "Tambahkan ruangan pertama untuk mulai mengelola data."
                : "Coba ubah kata kunci pencarian atau filter yang dipilih."}
            </p>
            {rooms.length === 0 ? (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-deep-purple"
              >
                <Icon icon="lucide:plus" className="h-3.5 w-3.5" />
                Tambah Ruangan
              </button>
            ) : (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
              >
                <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse">
                <thead>
                  <tr className="border-b border-black/10 bg-black/[0.015]">
                    <th scope="col" className={thClass}>
                      Nama Ruangan
                    </th>
                    <th scope="col" className={thClass}>
                      Kategori
                    </th>
                    <th scope="col" className={thClass}>
                      Kapasitas
                    </th>
                    <th scope="col" className={thClass}>
                      Harga / Jam
                    </th>
                    <th scope="col" className={thClass}>
                      Fasilitas Utama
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
                  {visibleRooms.map((room) => (
                    <tr
                      key={room.id}
                      className="border-b border-black/10 last:border-0"
                    >
                      <td className={tdClass}>
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-black/[0.04]">
                            {room.photos[0] ? (
                              <img
                                src={urlGambarDrive(room.photos[0])}
                                alt={room.name}
                                loading="lazy"
                                onError={tanganiErrorGambar}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <Icon
                                icon="lucide:image"
                                className="h-4 w-4 text-black/25"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="block max-w-[190px] truncate font-semibold text-black">
                              {room.name}
                            </span>
                            <span className="block max-w-[190px] truncate text-[12px] font-medium text-black/45">
                              {room.description || "-"}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className={`${tdClass} text-black/60`}>
                        <span className="block">
                          {room.categoryName || "-"}
                        </span>
                        <span className="block max-w-[160px] truncate text-[12px] font-medium text-black/40">
                          {room.jenisName || "-"}
                        </span>
                      </td>
                      <td className={`${tdClass} text-black/60`}>
                        {capacityLabel(room)}
                      </td>
                      <td className={tdClass}>Rp {formatPrice(room.price)}</td>
                      <td className={tdClass}>
                        <span
                          className="block max-w-[190px] truncate text-[13px] font-medium text-black/60"
                          title={room.fasilitas
                            .map((fasilitas) => fasilitas.name)
                            .join(", ")}
                        >
                          {room.fasilitas.length > 0
                            ? room.fasilitas
                                .map((fasilitas) => fasilitas.name)
                                .join(", ")
                            : "-"}
                        </span>
                      </td>
                      <td className={tdClass}>
                        <StatusSelect
                          compact
                          value={room.status}
                          roomName={room.name}
                          disabled={Boolean(statusUpdatingId)}
                          onChange={(nextStatus) =>
                            handleStatusChange(room.id, nextStatus)
                          }
                        />
                      </td>
                      <td className={`${tdClass} text-right`}>
                        <RoomActionsMenu
                          room={room}
                          onEdit={() => openEditForm(room)}
                          onDelete={() => setDeleteTarget(room)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-black/10 px-5 py-3.5 sm:flex-row">
              <p className="text-[13px] font-medium text-black/50">
                Menampilkan {filteredRooms.length === 0 ? 0 : startIndex + 1}-
                {Math.min(startIndex + PER_PAGE, filteredRooms.length)} dari{" "}
                {filteredRooms.length} ruangan
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  aria-label="Halaman sebelumnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="lucide:chevron-left" className="h-4 w-4" />
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (pageNumber) => (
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
                          : "border border-black/10 text-black/60 hover:border-primary/30 hover:text-primary"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  onClick={() =>
                    setPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Halaman berikutnya"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-black/50 transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-black/10 disabled:hover:text-black/50"
                >
                  <Icon icon="lucide:chevron-right" className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <AdminModal
        open={formOpen}
        title={retainedEditingRoom ? "Edit Ruangan" : "Tambah Ruangan"}
        description={
          retainedEditingRoom
            ? "Perbarui informasi ruangan yang sudah terdaftar."
            : "Lengkapi informasi ruangan baru untuk meeThink."
        }
        onClose={closeForm}
      >
        <RoomForm
          key={`${retainedEditingRoom?.id ?? "new"}-${formSession}`}
          initialRoom={retainedEditingRoom}
          kategoriOptions={kategoriOptions}
          jenisOptions={jenisOptions}
          fasilitasOptions={fasilitasOptions}
          fasilitasWajibIds={fasilitasWajibIds}
          onSubmit={handleSave}
          onCancel={closeForm}
          loading={saving}
        />
      </AdminModal>

      <DeleteDialog
        room={deleteTarget}
        open={Boolean(deleteTarget)}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </section>
  );
}
