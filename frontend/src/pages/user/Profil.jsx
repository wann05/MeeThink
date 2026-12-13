import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";
import { urlGambarDrive, tanganiErrorGambar } from "../../utils/urlGambar.js";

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

function formatTanggal(value) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return `${String(date.getDate()).padStart(2, "0")} ${NAMA_BULAN[date.getMonth()]} ${date.getFullYear()}`;
}

function validateForm(form) {
  const errors = {};
  const name = form.name.trim();
  const phone = form.phone.trim();

  if (!name) {
    errors.name = "Nama lengkap wajib diisi.";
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

function mapUser(row) {
  return {
    name: row?.name || "",
    email: row?.email || "",
    phone: row?.phone || "",
    profilePicture: row?.profilePicture || row?.photo_url || null,
    joinedAt: row?.joinedAt || row?.created_at || null,
  };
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
  const { user: authUser, loading: authLoading, authFetch, refreshSession } = useAuth();
  const [user, setUser] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const photoPreviewRef = useRef(null);

  useEffect(() => {
    if (authLoading) return undefined;

    let active = true;

    async function muatProfil() {
      if (!authUser) {
        setLoadingProfile(false);
        return;
      }

      try {
        const response = await authFetch("/auth/me");
        const mapped = mapUser(response?.user ?? authUser);
        if (!active) return;
        setUser(mapped);
        setForm({ name: mapped.name, phone: mapped.phone });
        setPhotoPreview(mapped.profilePicture);
      } catch (err) {
        if (active) setProfileError(err?.message || "Gagal memuat profil.");
      } finally {
        if (active) setLoadingProfile(false);
      }
    }

    muatProfil();

    return () => {
      active = false;
    };
  }, [authUser, authLoading, authFetch]);

  useEffect(() => {
    photoPreviewRef.current = photoPreview;
  }, [photoPreview]);

  useEffect(() => {
    return () => {
      if (photoPreviewRef.current?.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreviewRef.current);
      }
    };
  }, []);

  const displayedPhoto = isEditing ? photoPreview : user?.profilePicture;
  const isPhotoChanged = Boolean(photoFile);

  const handleStartEdit = () => {
    if (!user) return;
    setForm({ name: user.name, phone: user.phone });
    setPhotoPreview(user.profilePicture);
    setPhotoFile(null);
    setErrors({});
    setSuccessMessage("");
    setIsEditing(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCancelEdit = () => {
    if (!user) return;
    if (photoPreview?.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    setForm({ name: user.name, phone: user.phone });
    setPhotoPreview(user.profilePicture);
    setPhotoFile(null);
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
    if (file.size > 5 * 1024 * 1024) {
      setErrors((current) => ({
        ...current,
        photo: "Ukuran foto maksimal 5 MB.",
      }));
      event.target.value = "";
      return;
    }

    if (photoPreview?.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
    setPhotoFile(file);
    setErrors((current) => {
      if (!current.photo) return current;
      const next = { ...current };
      delete next.photo;
      return next;
    });
    event.target.value = "";
  };

  const handleCancelPhoto = () => {
    if (photoPreview?.startsWith("blob:")) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(user?.profilePicture ?? null);
    setPhotoFile(null);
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

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const nextErrors = validateForm(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("phone", form.phone.trim());
      if (photoFile) {
        formData.append("foto", photoFile, photoFile.name);
      }

      const response = await authFetch("/auth/profile", {
        method: "PUT",
        body: formData,
      });
      const mapped = mapUser(response?.user);
      setUser(mapped);
      setForm({ name: mapped.name, phone: mapped.phone });
      setPhotoPreview(mapped.profilePicture);
      setPhotoFile(null);
      setIsEditing(false);
      setSuccessMessage("Perubahan profil berhasil disimpan.");
      await refreshSession().catch(() => null);
    } catch (err) {
      setErrors({ submit: err?.message || "Gagal menyimpan profil." });
    } finally {
      setSaving(false);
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

      {loadingProfile ? (
        <p className="text-sm font-medium text-black/50">Memuat profil...</p>
      ) : profileError || !user ? (
        <p className="text-sm font-medium text-red-600">
          {profileError || "Profil tidak ditemukan."}
        </p>
      ) : (
        <div className="max-w-3xl">
          <div className="rounded-xl border border-black/10 bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
              {/* Foto profil */}
              <div className="flex flex-col items-center gap-3 sm:w-40 sm:shrink-0">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-thin-purple">
                  {displayedPhoto ? (
                    <img
                      src={urlGambarDrive(displayedPhoto)}
                      alt={`Foto profil ${user.name}`}
                      onError={tanganiErrorGambar}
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
                      <InfoRow label="Nomor Telepon" value={user.phone || "-"} />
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

                      <div>
                        <label
                          htmlFor="email"
                          className="mb-1.5 block text-sm font-medium leading-[1.5] text-black/50"
                        >
                          Email
                        </label>
                        <p
                          id="email"
                          className="w-full break-words rounded-lg border border-black/10 bg-black/[0.015] px-3.5 py-2.5 text-sm font-semibold text-black"
                        >
                          {user.email}
                        </p>
                        <p className="mt-1.5 text-xs font-medium leading-[1.5] text-black/50">
                          Email hanya dapat diubah di Pengaturan.
                        </p>
                      </div>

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

                    {errors.submit && (
                      <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[13px] font-medium text-red-600">
                        {errors.submit}
                      </p>
                    )}

                    <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={saving}
                        className="inline-flex w-full items-center justify-center rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {saving ? "Menyimpan..." : "Simpan Perubahan"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
