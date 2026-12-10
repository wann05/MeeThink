import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";

const INITIAL_ADMIN = {
  name: "Wandy Pratama",
  email: "admin@meethink.id",
  phone: "0812-3456-7890",
  profilePicture: null,
  joinedAt: "2025-01-15",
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

const INPUT_CLASS =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm font-medium text-black outline-none transition-colors placeholder:text-black/25 focus:ring-2 focus:ring-primary/20";

const BUTTON_PRIMARY =
  "inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto";

const BUTTON_SECONDARY =
  "inline-flex w-full items-center justify-center rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 sm:w-auto";

const BUTTON_DANGER =
  "inline-flex w-full items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/30 sm:w-auto";

function Modal({ title, description, onClose, children }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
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
        className="max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-left"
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
            className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-black/40 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          >
            <Icon icon="bx:x" aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

function SuccessMessage({ children }) {
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-lg bg-thin-purple px-3 py-2.5 text-sm font-medium leading-[1.5] text-primary"
    >
      <Icon
        icon="bx:check-circle"
        aria-hidden="true"
        className="mt-0.5 h-4 w-4 shrink-0"
      />
      <span>{children}</span>
    </p>
  );
}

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

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium leading-[1.5] text-black/50"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${INPUT_CLASS} pr-11 ${
            error ? "border-primary" : "border-black/10 focus:border-primary"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={
            visible ? "Sembunyikan password" : "Tampilkan password"
          }
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-black/40 transition-colors hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30"
        >
          <Icon
            icon={visible ? "lucide:eye-off" : "lucide:eye"}
            aria-hidden="true"
            className="h-4 w-4"
          />
        </button>
      </div>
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

function SettingGroup({ title, children }) {
  return (
    <section>
      <h3 className="mb-3 text-base font-semibold leading-[1.3] text-black">
        {title}
      </h3>
      <div className="divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 bg-white">
        {children}
      </div>
    </section>
  );
}

function SettingRow({ icon, title, description, onClick, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 px-5 py-2 text-left transition-colors hover:bg-black/[0.02] focus-visible:outline-none focus-visible:bg-black/[0.03]"
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-lg ${
          danger ? "text-red-600" : "text-black/60"
        }`}
      >
        <Icon icon={icon} aria-hidden="true" className="h-auto w-6" />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block text-sm font-semibold leading-[1.4] ${
            danger ? "text-red-600" : "text-black"
          }`}
        >
          {title}
        </span>
        <span className="mt-0.5 block text-xs font-medium leading-[1.5] text-black/50">
          {description}
        </span>
      </span>

      <Icon
        icon="bx:chevron-right"
        aria-hidden="true"
        className={`h-5 w-5 shrink-0 ${
          danger ? "text-red-600/60" : "text-black/25"
        }`}
      />
    </button>
  );
}

function PasswordModal({ onClose }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!oldPassword.trim()) {
      nextErrors.oldPassword = "Password lama wajib diisi.";
    }

    if (!newPassword.trim()) {
      nextErrors.newPassword = "Password baru wajib diisi.";
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = "Password baru minimal 8 karakter.";
    } else if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      nextErrors.newPassword =
        "Password baru harus mengandung huruf dan angka.";
    }

    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Konfirmasi password baru wajib diisi.";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword =
        "Konfirmasi password baru harus sama dengan password baru.";
    }

    setErrors(nextErrors);
    setSuccessMessage("");

    if (Object.keys(nextErrors).length > 0) return;

    setSuccessMessage("Password berhasil diperbarui.");
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <Modal
      title="Ubah Password"
      description="Ganti password akun untuk menjaga keamanan akunmu."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <PasswordField
          id="old-password"
          label="Password Lama"
          value={oldPassword}
          onChange={(event) => {
            setOldPassword(event.target.value);
            setErrors((current) => ({ ...current, oldPassword: undefined }));
            setSuccessMessage("");
          }}
          error={errors.oldPassword}
          autoComplete="current-password"
        />
        <PasswordField
          id="new-password"
          label="Password Baru"
          value={newPassword}
          onChange={(event) => {
            setNewPassword(event.target.value);
            setErrors((current) => ({ ...current, newPassword: undefined }));
            setSuccessMessage("");
          }}
          error={errors.newPassword}
          autoComplete="new-password"
        />
        <PasswordField
          id="confirm-password"
          label="Konfirmasi Password Baru"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            setErrors((current) => ({
              ...current,
              confirmPassword: undefined,
            }));
            setSuccessMessage("");
          }}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        {successMessage && <SuccessMessage>{successMessage}</SuccessMessage>}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
            Batal
          </button>
          <button type="submit" className={BUTTON_PRIMARY}>
            Simpan Password
          </button>
        </div>
      </form>
    </Modal>
  );
}

function LogoutModal({ adminName, onClose, onConfirm }) {
  return (
    <Modal
      title="Logout"
      description="Apakah kamu yakin ingin keluar dari akun admin?"
      onClose={onClose}
    >
      <p className="rounded-lg border border-red-600/20 bg-red-50 px-3.5 py-2.5 text-sm font-medium leading-[1.5] text-red-700">
        Admin <span className="font-bold">{adminName}</span> akan keluar dari
        akun meeThink pada perangkat ini dan perlu login kembali untuk mengakses
        dashboard.
      </p>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
          Batal
        </button>
        <button type="button" onClick={onConfirm} className={BUTTON_DANGER}>
          Logout
        </button>
      </div>
    </Modal>
  );
}

function validateProfile(form) {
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

export default function Pengaturan() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const fileInputRef = useRef(null);

  const [admin, setAdmin] = useState(INITIAL_ADMIN);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: INITIAL_ADMIN.name,
    phone: INITIAL_ADMIN.phone,
  });
  const [photoPreview, setPhotoPreview] = useState(
    INITIAL_ADMIN.profilePicture,
  );
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [activeModal, setActiveModal] = useState(null);

  const displayedPhoto = isEditing ? photoPreview : admin.profilePicture;
  const isPhotoChanged = photoPreview !== admin.profilePicture;

  const handleStartEdit = () => {
    setForm({ name: admin.name, phone: admin.phone });
    setPhotoPreview(admin.profilePicture);
    setErrors({});
    setSuccessMessage("");
    setIsEditing(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCancelEdit = () => {
    setForm({ name: admin.name, phone: admin.phone });
    setPhotoPreview(admin.profilePicture);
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
    setPhotoPreview(admin.profilePicture);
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

  const handleSubmitProfile = (event) => {
    event.preventDefault();

    const nextErrors = validateProfile(form);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    setAdmin((current) => ({
      ...current,
      name: form.name.trim(),
      phone: form.phone.trim(),
      profilePicture: photoPreview,
    }));
    setIsEditing(false);
    setSuccessMessage("Perubahan profil berhasil disimpan.");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openModal = (modal) => {
    setSuccessMessage("");
    setActiveModal(modal);
  };

  const closeModal = () => setActiveModal(null);

  const handleLogout = async () => {
    await logout();
    setActiveModal(null);
    navigate("/login", { replace: true });
  };

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Pengaturan
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Kelola profil admin, keamanan akun, dan sesi meeThink.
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

      <div className="max-w-3xl space-y-8">
        <SettingGroup title="Profil Admin">
          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-start">
              <div className="flex flex-col items-center gap-3 sm:w-40 sm:shrink-0">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-thin-purple">
                  {displayedPhoto ? (
                    <img
                      src={displayedPhoto}
                      alt={`Foto profil ${admin.name}`}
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
                      aria-label="Pilih foto profil admin"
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

              <div className="min-w-0 flex-1">
                {!isEditing ? (
                  <>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-medium leading-[1.5] text-black/50">
                          Nama Lengkap
                        </p>
                        <h3 className="m-0 mt-1 break-words text-xl font-bold leading-[1.3] tracking-tight text-black sm:text-2xl">
                          {admin.name}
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
                      <InfoRow label="Email" value={admin.email} />
                      <InfoRow label="Nomor Telepon" value={admin.phone} />
                      <InfoRow
                        label="Tanggal Bergabung"
                        value={formatTanggal(admin.joinedAt)}
                      />
                    </dl>
                  </>
                ) : (
                  <form onSubmit={handleSubmitProfile} noValidate>
                    <div className="space-y-5">
                      <ProfileField
                        id="admin-name"
                        label="Nama Lengkap"
                        value={form.name}
                        onChange={handleFieldChange("name")}
                        error={errors.name}
                        placeholder="Masukkan nama lengkap"
                        autoComplete="name"
                      />
                      <ProfileField
                        id="admin-phone"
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
                          Email
                        </p>
                        <p className="break-words text-sm font-semibold leading-[1.5] text-black sm:text-base">
                          {admin.email}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1.5 text-sm font-medium leading-[1.5] text-black/50">
                          Tanggal Bergabung
                        </p>
                        <p className="text-sm font-semibold leading-[1.5] text-black sm:text-base">
                          {formatTanggal(admin.joinedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className={BUTTON_SECONDARY}
                      >
                        Batal
                      </button>
                      <button type="submit" className={BUTTON_PRIMARY}>
                        Simpan Perubahan
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </SettingGroup>

        <SettingGroup title="Keamanan Akun">
          <SettingRow
            icon="boxicons:lock-filled"
            title="Ubah Password"
            description="Ganti password akun untuk menjaga keamanan akunmu"
            onClick={() => openModal("password")}
          />
        </SettingGroup>

        <SettingGroup title="Tindakan Akun">
          <SettingRow
            icon="fluent:arrow-exit-12-filled"
            title="Logout"
            description="Keluar dari akun admin meeThink pada perangkat ini"
            onClick={() => openModal("logout")}
            danger
          />
        </SettingGroup>
      </div>

      {activeModal === "password" && <PasswordModal onClose={closeModal} />}
      {activeModal === "logout" && (
        <LogoutModal
          adminName={admin.name}
          onClose={closeModal}
          onConfirm={handleLogout}
        />
      )}
    </section>
  );
}
