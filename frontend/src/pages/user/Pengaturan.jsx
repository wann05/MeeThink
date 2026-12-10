import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";

const CURRENT_EMAIL = "wandy@example.com";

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
        aria-labelledby="pengaturan-modal-title"
        className="max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-left"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="pengaturan-modal-title"
              className="m-0 text-lg font-bold leading-[1.3] tracking-tight text-black"
            >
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

function TextField({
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
            Simpan Perubahan
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EmailModal({ onClose }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    const value = email.trim();
    let nextError = "";

    if (!value) {
      nextError = "Email baru wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      nextError = "Format email tidak valid.";
    }

    setError(nextError);
    setSuccessMessage("");

    if (nextError) return;

    setSuccessMessage("Email berhasil diperbarui.");
    setEmail("");
  };

  return (
    <Modal
      title="Ubah Email"
      description="Perbarui alamat email yang terhubung dengan akunmu."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <p className="text-sm font-medium leading-[1.5] text-black/50">
            Email Saat Ini
          </p>
          <p className="mt-1 break-words rounded-lg border border-black/10 px-3.5 py-2.5 text-sm font-semibold text-black">
            {CURRENT_EMAIL}
          </p>
        </div>

        <TextField
          id="new-email"
          label="Email Baru"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError("");
            setSuccessMessage("");
          }}
          error={error}
          placeholder="Masukkan alamat email baru"
          autoComplete="email"
          inputMode="email"
        />

        {successMessage && <SuccessMessage>{successMessage}</SuccessMessage>}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
            Batal
          </button>
          <button type="submit" className={BUTTON_PRIMARY}>
            Simpan Perubahan
          </button>
        </div>
      </form>
    </Modal>
  );
}

function HelpModal({ onClose }) {
  return (
    <Modal title="Pusat Bantuan" onClose={onClose}>
      <p className="text-sm font-medium leading-[1.6] text-black/70">
        Halaman Pusat Bantuan belum tersedia. Untuk bantuan lebih lanjut,
        hubungi tim meeThink melalui email berikut.
      </p>

      <div className="mt-4 rounded-lg border border-black/10 px-4 py-3">
        <p className="text-xs font-medium leading-[1.5] text-black/50">
          Email Bantuan
        </p>
        <a
          href="mailto:support@meethink.id"
          className="mt-0.5 inline-block break-all text-sm font-semibold text-primary hover:underline"
        >
          support@meethink.id
        </a>
      </div>

      <div className="mt-5 flex justify-end">
        <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
          Tutup
        </button>
      </div>
    </Modal>
  );
}

function LogoutModal({ onClose, onConfirm }) {
  return (
    <Modal
      title="Logout"
      description="Apakah kamu yakin ingin keluar dari akun?"
      onClose={onClose}
    >
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
          Batal
        </button>
        <button type="button" onClick={onConfirm} className={BUTTON_PRIMARY}>
          Logout
        </button>
      </div>
    </Modal>
  );
}

function DeleteAccountModal({ onClose, onConfirm }) {
  return (
    <Modal title="Hapus Akun" onClose={onClose}>
      <p className="text-sm font-medium leading-[1.6] text-black/70">
        Penghapusan akun bersifat permanen dan tidak dapat dibatalkan. Seluruh
        informasi yang terkait dengan akunmu akan ikut terhapus.
      </p>

      <p className="mt-4 rounded-lg border border-red-600/20 bg-red-50 px-3.5 py-2.5 text-sm font-medium leading-[1.5] text-red-700">
        Pastikan kamu benar-benar yakin sebelum melanjutkan tindakan ini.
      </p>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
          Batal
        </button>
        <button type="button" onClick={onConfirm} className={BUTTON_DANGER}>
          Hapus Akun
        </button>
      </div>
    </Modal>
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
          danger ? " text-red-600" : "text-black/60"
        }`}
      >
        <Icon icon={icon} aria-hidden="true" className="h-auto w-6" />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={`block text-sm font-semibold leading-[1.4] sm:text-sm ${
            danger ? "text-red-600" : "text-black"
          }`}
        >
          {title}
        </span>
        <span className="mt-0.5 block text-xs font-medium leading-[1.5] text-black/50 sm:text-xs">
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

export default function Pengaturan() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [activeModal, setActiveModal] = useState(null);
  const [notice, setNotice] = useState("");

  const openModal = (modal) => {
    setNotice("");
    setActiveModal(modal);
  };

  const closeModal = () => setActiveModal(null);

  const handleLogout = async () => {
    await logout();
    setActiveModal(null);
    navigate("/login", { replace: true });
  };

  const handleDeleteAccount = () => {
    setActiveModal(null);
    setNotice("Permintaan hapus akun belum dapat diproses pada versi ini.");
  };

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Pengaturan
        </h2>
        <p className="mt-2 text-sm font-medium leading-[1.5] text-black/50">
          Kelola keamanan dan preferensi akun meeThink kamu.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          className="mb-4 flex items-center gap-2 text-sm font-medium leading-[1.5] text-black/70"
        >
          <Icon
            icon="bx:info-circle"
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-black/50"
          />
          {notice}
        </p>
      )}

      <div className="max-w-3xl space-y-8">
        <SettingGroup title="Keamanan Akun">
          <SettingRow
            icon="boxicons:lock-filled"
            title="Ubah Password"
            description="Ganti password akun untuk menjaga keamanan akunmu"
            onClick={() => openModal("password")}
          />
          <SettingRow
            icon="fluent:mail-16-filled"
            title="Ubah Email"
            description="Perbarui alamat email yang terhubung dengan akunmu"
            onClick={() => openModal("email")}
          />
        </SettingGroup>

        <SettingGroup title="Bantuan">
          <SettingRow
            icon="coolicons:chat-circle-help-fill"
            title="Pusat Bantuan"
            description="Temukan bantuan dan informasi mengenai penggunaan meeThink"
            onClick={() => openModal("help")}
          />
        </SettingGroup>

        <SettingGroup title="Tindakan Akun">
          <SettingRow
            icon="fluent:arrow-exit-12-filled"
            title="Logout"
            description="Keluar dari akun meeThink pada perangkat ini"
            onClick={() => openModal("logout")}
          />
          <SettingRow
            icon="coolicons:trash-full-fill"
            title="Hapus Akun"
            description="Hapus akun dan seluruh informasi yang terkait secara permanen"
            onClick={() => openModal("delete")}
            danger
          />
        </SettingGroup>
      </div>

      {activeModal === "password" && <PasswordModal onClose={closeModal} />}
      {activeModal === "email" && <EmailModal onClose={closeModal} />}
      {activeModal === "help" && <HelpModal onClose={closeModal} />}
      {activeModal === "logout" && (
        <LogoutModal onClose={closeModal} onConfirm={handleLogout} />
      )}
      {activeModal === "delete" && (
        <DeleteAccountModal
          onClose={closeModal}
          onConfirm={handleDeleteAccount}
        />
      )}
    </section>
  );
}
