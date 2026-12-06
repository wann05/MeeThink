import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@iconify/react";

const KATEGORI_OPTIONS = [
  "Individual Desk",
  "Group Desk",
  "Study Room",
  "Discussion Room",
  "Meeting Room",
  "Conference Room",
  "Workshop Room",
  "Collaborate Room",
];

const FASILITAS_OPTIONS = [
  "Partisi Privasi",
  "Ruang Tertutup",
  "Whiteboard",
  "Proyektor / Layar TV",
  "Speaker dan Mikrofon",
  "Video Conference",
  "Meja Fleksibel",
];

const STATUS_OPTIONS = ["Tersedia", "Tidak Tersedia", "Dalam Perbaikan"];

const PER_PAGE = 10;

const INITIAL_ROOMS = [
  {
    id: "room-1",
    nama: "Individual Desk",
    kategori: "Individual Desk",
    deskripsi:
      "Meja kerja individu dengan privasi ekstra untuk fokus bekerja sendiri.",
    kapasitasMin: 1,
    kapasitasMax: 1,
    harga: 10000,
    fasilitas: ["Partisi Privasi", "Meja Fleksibel"],
    photos: [
      "/images/individualroom.jpg",
      "/images/individual-desk-1.jpg",
      "/images/individual-desk-2.jpg",
    ],
    status: "Tersedia",
  },
  {
    id: "room-2",
    nama: "Study Room",
    kategori: "Study Room",
    deskripsi:
      "Ruang belajar berkelompok yang tenang dan nyaman untuk belajar bersama.",
    kapasitasMin: 2,
    kapasitasMax: 4,
    harga: 35000,
    fasilitas: ["Partisi Privasi", "Ruang Tertutup", "Meja Fleksibel"],
    photos: [
      "/images/Studyroom.jpg",
      "/images/ruang-group.jpg",
      "/images/ruang-focus.jpg",
    ],
    status: "Tersedia",
  },
  {
    id: "room-3",
    nama: "Discussion Room",
    kategori: "Discussion Room",
    deskripsi:
      "Ruang diskusi dengan whiteboard dan perangkat suara agar ide mengalir.",
    kapasitasMin: 4,
    kapasitasMax: 8,
    harga: 60000,
    fasilitas: ["Whiteboard", "Speaker dan Mikrofon", "Meja Fleksibel"],
    photos: [
      "/images/Discusionroom.jpg",
      "/images/ruang-group.jpg",
      "/images/ruang-meeting.jpg",
    ],
    status: "Tersedia",
  },
  {
    id: "room-4",
    nama: "Meeting Room",
    kategori: "Meeting Room",
    deskripsi:
      "Ruang rapat privat dengan tata letak profesional untuk pertemuan tim.",
    kapasitasMin: 6,
    kapasitasMax: 12,
    harga: 100000,
    fasilitas: [
      "Partisi Privasi",
      "Ruang Tertutup",
      "Whiteboard",
      "Proyektor / Layar TV",
      "Meja Fleksibel",
    ],
    photos: [
      "/images/Meetingroom.jpg",
      "/images/ruang-meeting.jpg",
      "/images/ruang-group.jpg",
    ],
    status: "Tersedia",
  },
  {
    id: "room-5",
    nama: "Conference Room",
    kategori: "Conference Room",
    deskripsi:
      "Ruang konferensi luas dengan fasilitas presentasi dan video conference.",
    kapasitasMin: 12,
    kapasitasMax: 20,
    harga: 200000,
    fasilitas: [
      "Ruang Tertutup",
      "Whiteboard",
      "Proyektor / Layar TV",
      "Speaker dan Mikrofon",
      "Video Conference",
      "Meja Fleksibel",
    ],
    photos: [
      "/images/conferenseroom.jpg",
      "/images/ruang-meeting.jpg",
      "/images/ruang-group.jpg",
    ],
    status: "Tidak Tersedia",
  },
  {
    id: "room-6",
    nama: "Workshop Room",
    kategori: "Workshop Room",
    deskripsi:
      "Ruang workshop fleksibel untuk pelatihan, kelas, dan kegiatan kolaboratif.",
    kapasitasMin: 15,
    kapasitasMax: 30,
    harga: 250000,
    fasilitas: [
      "Partisi Privasi",
      "Ruang Tertutup",
      "Whiteboard",
      "Proyektor / Layar TV",
      "Speaker dan Mikrofon",
      "Video Conference",
      "Meja Fleksibel",
    ],
    photos: [
      "/images/workshoproom.jpg",
      "/images/ruang-group.jpg",
      "/images/ruang-meeting.jpg",
    ],
    status: "Dalam Perbaikan",
  },
];

const thClass =
  "whitespace-nowrap px-4 py-3 text-left text-[12px] font-semibold text-black/50 sm:px-5";
const tdClass =
  "whitespace-nowrap px-4 py-3.5 text-left text-[14px] font-medium text-black sm:px-5";

const fieldClass =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-black placeholder:font-normal placeholder:text-black/30 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const selectClass = `${fieldClass} cursor-pointer appearance-none pr-9`;
const labelClass = "mb-1.5 block text-[13px] font-semibold text-black/70";

function formatPrice(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function capacityLabel(room) {
  return room.kapasitasMin === room.kapasitasMax
    ? `${room.kapasitasMin} orang`
    : `${room.kapasitasMin}-${room.kapasitasMax} orang`;
}

function createEmptyForm() {
  return {
    nama: "",
    kategori: "",
    deskripsi: "",
    kapasitasMin: "",
    kapasitasMax: "",
    harga: "",
    fasilitas: [],
    photos: ["", "", ""],
    status: "Tersedia",
  };
}

function normalizePhotos(room) {
  const photos = Array.isArray(room?.photos)
    ? room.photos.slice(0, 3)
    : [];
  while (photos.length < 3) photos.push("");
  return photos;
}

function formFromRoom(room) {
  if (!room) return createEmptyForm();
  return {
    nama: room.nama,
    kategori: room.kategori,
    deskripsi: room.deskripsi,
    kapasitasMin: String(room.kapasitasMin),
    kapasitasMax: String(room.kapasitasMax),
    harga: String(room.harga),
    fasilitas: [...room.fasilitas],
    photos: normalizePhotos(room),
    status: room.status,
  };
}

function StatusSelect({ value, onChange, roomName, compact = false }) {
  return (
    <div className={compact ? "relative w-[150px]" : "relative"}>
      <span className="sr-only">{`Ubah status ${roomName}`}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${selectClass} ${
          compact ? "py-1.5 text-[12px] font-semibold" : ""
        }`}
      >
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <Icon
        icon="lucide:chevron-down"
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-black/40"
      />
    </div>
  );
}

function AdminModal({ open, title, description, onClose, children }) {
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
        className="my-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-black/10 bg-white"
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

function RoomForm({ initialRoom, onSubmit, onCancel }) {
  const isEdit = Boolean(initialRoom);
  const [form, setForm] = useState(() => formFromRoom(initialRoom));
  const [errors, setErrors] = useState({});

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  const toggleFasilitas = (fasilitas) => {
    setForm((current) => ({
      ...current,
      fasilitas: current.fasilitas.includes(fasilitas)
        ? current.fasilitas.filter((item) => item !== fasilitas)
        : [...current.fasilitas, fasilitas],
    }));
  };

  const handlePhoto = (event, index) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((current) => {
        const photos = [...current.photos];
        photos[index] = reader.result;
        return { ...current, photos };
      });
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = (index) => {
    setForm((current) => {
      const photos = [...current.photos];
      photos[index] = "";
      return { ...current, photos };
    });
  };

  const validate = () => {
    const next = {};
    if (!form.nama.trim()) next.nama = "Nama ruangan wajib diisi.";
    if (!form.kategori) next.kategori = "Kategori wajib dipilih.";
    if (!form.deskripsi.trim()) next.deskripsi = "Deskripsi wajib diisi.";

    const min = Number(form.kapasitasMin);
    const max = Number(form.kapasitasMax);
    if (!form.kapasitasMin.trim() || Number.isNaN(min) || min < 1) {
      next.kapasitasMin = "Kapasitas minimum minimal 1.";
    }
    if (!form.kapasitasMax.trim() || Number.isNaN(max) || max < 1) {
      next.kapasitasMax = "Kapasitas maksimum minimal 1.";
    } else if (!next.kapasitasMin && max < min) {
      next.kapasitasMax = "Maksimum harus ≥ minimum.";
    }

    const harga = Number(form.harga);
    if (!form.harga.trim() || Number.isNaN(harga) || harga <= 0) {
      next.harga = "Harga per jam wajib diisi.";
    }

    return next;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      nama: form.nama.trim(),
      kategori: form.kategori,
      deskripsi: form.deskripsi.trim(),
      kapasitasMin: Number(form.kapasitasMin),
      kapasitasMax: Number(form.kapasitasMax),
      harga: Number(form.harga),
      fasilitas: form.fasilitas,
      photos: form.photos,
      status: form.status,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ruangan-nama" className={labelClass}>
              Nama Ruangan <span className="text-red-500">*</span>
            </label>
            <input
              id="ruangan-nama"
              type="text"
              value={form.nama}
              onChange={(e) => setField("nama", e.target.value)}
              placeholder="Contoh: Meeting Room A"
              className={fieldClass}
            />
            {errors.nama && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.nama}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ruangan-kategori" className={labelClass}>
              Kategori Ruangan <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="ruangan-kategori"
                value={form.kategori}
                onChange={(e) => setField("kategori", e.target.value)}
                className={selectClass}
              >
                <option value="">Pilih kategori</option>
                {KATEGORI_OPTIONS.map((kategori) => (
                  <option key={kategori} value={kategori}>
                    {kategori}
                  </option>
                ))}
              </select>
              <Icon
                icon="lucide:chevron-down"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
              />
            </div>
            {errors.kategori && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.kategori}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="ruangan-deskripsi" className={labelClass}>
            Deskripsi Ruangan <span className="text-red-500">*</span>
          </label>
          <textarea
            id="ruangan-deskripsi"
            rows={3}
            value={form.deskripsi}
            onChange={(e) => setField("deskripsi", e.target.value)}
            placeholder="Jelaskan suasana dan keunggulan ruangan ini..."
            className={`${fieldClass} resize-none leading-[1.5]`}
          />
          {errors.deskripsi && (
            <p className="mt-1 text-[12px] font-medium text-red-500">
              {errors.deskripsi}
            </p>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="ruangan-kapasitas-min" className={labelClass}>
              Kapasitas Min <span className="text-red-500">*</span>
            </label>
            <input
              id="ruangan-kapasitas-min"
              type="number"
              min="1"
              value={form.kapasitasMin}
              onChange={(e) => setField("kapasitasMin", e.target.value)}
              placeholder="1"
              className={`${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
            />
            {errors.kapasitasMin && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.kapasitasMin}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="ruangan-kapasitas-max" className={labelClass}>
              Kapasitas Max <span className="text-red-500">*</span>
            </label>
            <input
              id="ruangan-kapasitas-max"
              type="number"
              min="1"
              value={form.kapasitasMax}
              onChange={(e) => setField("kapasitasMax", e.target.value)}
              placeholder="4"
              className={`${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
            />
            {errors.kapasitasMax && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.kapasitasMax}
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
              min="0"
              value={form.harga}
              onChange={(e) => setField("harga", e.target.value)}
              placeholder="100000"
              className={`${fieldClass} [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
            />
            {errors.harga && (
              <p className="mt-1 text-[12px] font-medium text-red-500">
                {errors.harga}
              </p>
            )}
          </div>
        </div>

        <div className="mt-4">
          <p className={labelClass}>Fasilitas Ruangan</p>
          <div className="grid grid-cols-1 gap-2 rounded-lg border border-black/10 p-3 sm:grid-cols-2">
            {FASILITAS_OPTIONS.map((fasilitas) => {
              const checked = form.fasilitas.includes(fasilitas);
              return (
                <label
                  key={fasilitas}
                  className="flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-black/70"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFasilitas(fasilitas)}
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
                  {fasilitas}
                </label>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <p className={labelClass}>Foto Ruangan</p>
          <div className="grid grid-cols-3 gap-3">
            {form.photos.map((photo, index) => (
              <div key={index} className="relative">
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={`Foto ${index + 1} ruangan`}
                      className="aspect-[4/3] w-full rounded-lg border border-black/10 object-cover"
                    />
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
                  <label className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-black/20 bg-black/[0.02] text-black/40 transition-colors hover:border-primary hover:text-primary">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(event) => handlePhoto(event, index)}
                      className="sr-only"
                    />
                    <Icon icon="lucide:camera" className="h-5 w-5" />
                    <span className="text-[11px] font-semibold">
                      Foto {index + 1}
                    </span>
                  </label>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 sm:w-52">
          <label htmlFor="ruangan-status" className={labelClass}>
            Status Ketersediaan
          </label>
          <div className="relative">
            <select
              id="ruangan-status"
              value={form.status}
              onChange={(e) => setField("status", e.target.value)}
              className={selectClass}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <Icon
              icon="lucide:chevron-down"
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-black/10 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5"
        >
          Batal
        </button>
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
        >
          {isEdit ? "Simpan Perubahan" : "Simpan Ruangan"}
        </button>
      </div>
    </form>
  );
}

function DeleteDialog({ room, onConfirm, onCancel }) {
  return (
    <AdminModal
      open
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
            <span className="font-bold text-black">{room.nama}</span>? Data
            ruangan akan hilang dari daftar.
          </p>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-black/10 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-lg border border-black/15 px-4 py-2 text-sm font-semibold text-black/70 transition-colors hover:bg-black/5"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
        >
          <Icon icon="lucide:trash-2" className="h-4 w-4" />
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
        aria-label={`Menu aksi ${room.nama}`}
        title={`Menu aksi ${room.nama}`}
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
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [search, setSearch] = useState("");
  const [kategori, setKategori] = useState("Semua");
  const [status, setStatus] = useState("Semua");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return rooms.filter((room) => {
      const matchSearch = room.nama.toLowerCase().includes(query);
      const matchKategori = kategori === "Semua" || room.kategori === kategori;
      const matchStatus = status === "Semua" || room.status === status;
      return matchSearch && matchKategori && matchStatus;
    });
  }, [rooms, search, kategori, status]);

  const totalPages = Math.max(1, Math.ceil(filteredRooms.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PER_PAGE;
  const visibleRooms = filteredRooms.slice(startIndex, startIndex + PER_PAGE);

  const openAddForm = () => {
    setEditingRoom(null);
    setFormOpen(true);
  };

  const openEditForm = (room) => {
    setEditingRoom(room);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingRoom(null);
  };

  const handleSubmit = (data) => {
    if (editingRoom) {
      setRooms((current) =>
        current.map((room) =>
          room.id === editingRoom.id ? { ...room, ...data } : room,
        ),
      );
    } else {
      setRooms((current) => [
        { id: `room-${Date.now()}`, ...data },
        ...current,
      ]);
    }
    closeForm();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setRooms((current) =>
      current.filter((room) => room.id !== deleteTarget.id),
    );
    setDeleteTarget(null);
  };

  const handleStatusChange = (roomId, nextStatus) => {
    setRooms((current) =>
      current.map((room) =>
        room.id === roomId ? { ...room, status: nextStatus } : room,
      ),
    );
  };

  const resetFilters = () => {
    setSearch("");
    setKategori("Semua");
    setStatus("Semua");
    setPage(1);
  };

  const filterSelectClass = `${fieldClass} cursor-pointer appearance-none pr-9`;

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
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple"
        >
          <Icon icon="lucide:plus" className="h-4 w-4" />
          Tambah Ruangan
        </button>
      </div>

      <section className="rounded-xl border border-black/10 bg-white">
        <div className="flex flex-col gap-3 border-b border-black/10 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <Icon
              icon="lucide:search"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/30"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama ruangan..."
              aria-label="Cari nama ruangan"
              className={`${fieldClass} pl-9`}
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative w-full sm:w-48">
              <select
                value={kategori}
                onChange={(e) => {
                  setKategori(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter kategori"
                className={filterSelectClass}
              >
                <option value="Semua">Semua Kategori</option>
                {KATEGORI_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <Icon
                icon="lucide:chevron-down"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
              />
            </div>

            <div className="relative w-full sm:w-44">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter status ketersediaan"
                className={filterSelectClass}
              >
                <option value="Semua">Semua Status</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <Icon
                icon="lucide:chevron-down"
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
              />
            </div>
          </div>
        </div>

        {filteredRooms.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.03]">
              <Icon icon="lucide:search-x" className="h-6 w-6 text-black/30" />
            </div>
            <p className="mt-4 text-[15px] font-semibold text-black">
              Ruangan tidak ditemukan
            </p>
            <p className="mt-1 text-[13px] font-medium text-black/50">
              Coba ubah kata kunci pencarian atau filter yang dipilih.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3.5 py-2 text-[13px] font-semibold text-black/70 transition-colors hover:border-primary hover:text-primary"
            >
              <Icon icon="lucide:rotate-ccw" className="h-3.5 w-3.5" />
              Reset Filter
            </button>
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
                        <span className="block max-w-[180px] truncate font-semibold text-black">
                          {room.nama}
                        </span>
                      </td>
                      <td className={`${tdClass} text-black/60`}>
                        {room.kategori}
                      </td>
                      <td className={`${tdClass} text-black/60`}>
                        {capacityLabel(room)}
                      </td>
                      <td className={tdClass}>Rp {formatPrice(room.harga)}</td>
                      <td className={tdClass}>
                        <span
                          className="block max-w-[190px] truncate text-[13px] font-medium text-black/60"
                          title={room.fasilitas.join(", ")}
                        >
                          {room.fasilitas.length > 0
                            ? room.fasilitas.join(", ")
                            : "-"}
                        </span>
                      </td>
                      <td className={tdClass}>
                        <StatusSelect
                          compact
                          value={room.status}
                          roomName={room.nama}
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
                Menampilkan {startIndex + 1}–
                {Math.min(startIndex + PER_PAGE, filteredRooms.length)} dari{" "}
                {filteredRooms.length} ruangan
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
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
                    setPage((current) => Math.min(totalPages, current + 1))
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

      {formOpen && (
        <AdminModal
          open
          title={editingRoom ? "Edit Ruangan" : "Tambah Ruangan"}
          description={
            editingRoom
              ? "Perbarui informasi ruangan yang sudah terdaftar."
              : "Lengkapi informasi ruangan baru untuk meeThink."
          }
          onClose={closeForm}
        >
          <RoomForm
            key={editingRoom?.id ?? "new"}
            initialRoom={editingRoom}
            onSubmit={handleSubmit}
            onCancel={closeForm}
          />
        </AdminModal>
      )}

      {deleteTarget && (
        <DeleteDialog
          room={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
}
