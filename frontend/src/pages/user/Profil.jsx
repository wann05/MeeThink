import { useRef, useState } from "react";
import { Icon } from "@iconify/react";

const INITIAL_USER = {
  name: "Wandy Jesaya Simanjuntak",
  email: "wandy@example.com",
  phone: "081234567890",
  profilePicture: null,
  joinedAt: "2026-12-01",
};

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

function formatTanggal(isoDate) {
  const [year, month, day] = isoDate.split("-");
  const namaBulan = NAMA_BULAN[Number(month) - 1];

  if (!year || !month || !day || !namaBulan) {
    return isoDate;
  }

  return `${day.padStart(2, "0")} ${namaBulan} ${year}`;
}

function validateForm(form) {
  const errors = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const phone = form.phone.trim();

  if (!name) {
    errors.name = "Nama lengkap wajib diisi.";
  }

  if (!email) {
    errors.email = "Email wajib diisi.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Format email tidak valid.";
  }

  if (!phone) {
    errors.phone = "Nomor telepon wajib diisi.";
  } else if (!/^\+?[0-9\s()-]+$/.test(phone)) {
    errors.phone =
      "Nomor telepon hanya boleh berisi angka dan simbol +, -, spasi, atau tanda kurung.";
  } else {
    const jumlahDigit = phone.replace(/\D/g, "").length;
    if (jumlahDigit < 9 || jumlahDigit > 15) {
      errors.phone = "Nomor telepon harus terdiri dari 9 sampai 15 digit.";
    }
  }

  return errors;
}

const INPUT_CLASS =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm font-medium text-black outline-none transition-colors placeholder:text-black/25 focus:ring-2 focus:ring-primary/20";

function ProfileField({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
  inputMode,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium leading-[1.5] text-black/50"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${INPUT_CLASS} ${
          error ? "border-primary" : "border-black/10 focus:border-primary"
        }`}
      />
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium leading-[1.5] text-primary"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="grid grid-cols-1 gap-1 py-4 sm:grid-cols-[160px_1fr] sm:items-center sm:gap-6">
      <dt className="text-sm font-medium leading-[1.5] text-black/50">
        {label}
      </dt>
      <dd className="break-words text-sm font-semibold leading-[1.5] text-black sm:text-base">
        {value}
      </dd>
    </div>
  );
}

export default function Profil() {
  const [user, setUser] = useState(INITIAL_USER);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: INITIAL_USER.name,
    email: INITIAL_USER.email,
    phone: INITIAL_USER.phone,
  });
  const [photoPreview, setPhotoPreview] = useState(
    INITIAL_USER.profilePicture,
  );
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const fileInputRef = useRef(null);

  const displayedPhoto = isEditing ? photoPreview : user.profilePicture;
  const isPhotoChanged = photoPreview !== user.profilePicture;

  const handleStartEdit = () => {
    setForm({ name: user.name, email: user.email, phone: user.phone });
    setPhotoPreview(user.profilePicture);
    setErrors({});
    setSuccessMessage("");
    setIsEditing(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCancelEdit = () => {
    setForm({ name: user.name, email: user.email, phone: user.phone });
    setPhotoPreview(user.profilePicture);
    setErrors({});
    setIsEditing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFieldChange = (field) => (event) => {
    const { value } = event.target;

    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrors((current) => ({
        ...current,
        photo: "File yang dipilih harus berupa gambar.",
      }));
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(
        typeof reader.result === "string" ? reader.result : null,
      );
      setErrors((current) => {
        if (!current.photo) return current;
        const next = { ...current };
        delete next.photo;
        return next;
      });
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const handleCancelPhoto = () => {
    setPhotoPreview(user.profilePicture);
    setErrors((current) => {
      if (!current.photo) return current;
      const next = { ...current };
      delete next.photo;
      return next;
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setUser((current) => ({
      ...current,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      profilePicture: photoPreview,
    }));
    setIsEditing(false);
    setSuccessMessage("Perubahan profil berhasil disimpan.");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Profil Saya
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Kelola informasi pribadi dan detail akun meeThink kamu.
        </p>
      </div>

      {successMessage && (
        <p
          role="status"
          className="mb-4 flex items-center gap-2 text-sm font-medium leading-[1.5] text-primary"
        >
          <Icon icon="bx:check-circle" aria-hidden="true" className="h-4 w-4" />
          {successMessage}
        </p>
      )}

      <div className="max-w-3xl">
        <div className="rounded-xl border border-black/10 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
            {/* Foto profil */}
            <div className="flex flex-col items-center gap-3 sm:w-40 sm:shrink-0">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-thin-purple">
                {displayedPhoto ? (
                  <img
                    src={displayedPhoto}
                    alt={`Foto profil ${user.name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Icon
                    icon="reicon:user-filled"
                    aria-hidden="true"
                    className="h-11 w-11 text-primary"
                  />
                )}
              </div>

              {isEditing && (
                <div className="flex flex-col items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="sr-only"
                    aria-label="Pilih foto profil"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-black transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                  >
                    <Icon
                      icon="bx:camera"
                      aria-hidden="true"
                      className="h-4 w-4"
                    />
                    Ganti Foto
                  </button>

                  {isPhotoChanged && (
                    <button
                      type="button"
                      onClick={handleCancelPhoto}
                      className="text-xs font-medium text-black/50 transition-colors hover:text-primary"
                    >
                      Batalkan foto
                    </button>
                  )}

                  {errors.photo && (
                    <p className="text-center text-xs font-medium text-primary">
                      {errors.photo}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Informasi / form */}
            <div className="min-w-0 flex-1">
              {!isEditing ? (
                <>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-[1.5] text-black/50">
                        Nama Lengkap
                      </p>
                      <h3 className="m-0 mt-1 break-words text-xl font-bold leading-[1.3] tracking-tight text-black sm:text-2xl">
                        {user.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={handleStartEdit}
                      className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto"
                    >
                      <Icon
                        icon="bx:edit"
                        aria-hidden="true"
                        className="h-4 w-4"
                      />
                      Edit Profil
                    </button>
                  </div>

                  <dl className="mt-6 divide-y divide-black/10">
                    <InfoRow label="Email" value={user.email} />
                    <InfoRow label="Nomor Telepon" value={user.phone} />
                    <InfoRow
                      label="Tanggal Bergabung"
                      value={formatTanggal(user.joinedAt)}
                    />
                  </dl>
                </>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="space-y-5">
                    <ProfileField
                      id="name"
                      label="Nama Lengkap"
                      value={form.name}
                      onChange={handleFieldChange("name")}
                      error={errors.name}
                      placeholder="Masukkan nama lengkap"
                      autoComplete="name"
                    />
                    <ProfileField
                      id="email"
                      label="Email"
                      type="email"
                      value={form.email}
                      onChange={handleFieldChange("email")}
                      error={errors.email}
                      placeholder="Masukkan alamat email"
                      autoComplete="email"
                      inputMode="email"
                    />
                    <ProfileField
                      id="phone"
                      label="Nomor Telepon"
                      type="tel"
                      value={form.phone}
                      onChange={handleFieldChange("phone")}
                      error={errors.phone}
                      placeholder="Masukkan nomor telepon"
                      autoComplete="tel"
                      inputMode="tel"
                    />

                    <div>
                      <p className="mb-1.5 text-sm font-medium leading-[1.5] text-black/50">
                        Tanggal Bergabung
                      </p>
                      <p className="text-sm font-semibold leading-[1.5] text-black sm:text-base">
                        {formatTanggal(user.joinedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="inline-flex w-full items-center justify-center rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto"
                    >
                      Simpan Perubahan
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
