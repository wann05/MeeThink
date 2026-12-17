import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "../../context/authContext.js";
import logoutImage from "../../assets/img/logout.png";
import hapusAkunImage from "../../assets/img/hapus-akun.png";
import { usePopupTransition } from "../../utils/usePopupTransition.js";

const INPUT_CLASS =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm font-medium text-black outline-none transition-colors placeholder:text-black/25 focus:ring-2 focus:ring-primary/20";

const BUTTON_PRIMARY =
  "inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto";

const BUTTON_SECONDARY =
  "inline-flex w-full items-center justify-center rounded-lg border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto";

function Modal({ title, description, open = true, onClose, children }) {
  const { mounted, visible } = usePopupTransition(open);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      } ${open ? "" : "pointer-events-none"}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pengaturan-modal-title"
        className={`max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-left transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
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

function ErrorMessage({ children }) {
  return (
    <p
      role="alert"
      className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] font-medium leading-[1.5] text-red-600"
    >
      {children}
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

function PasswordModalForm({ onClose, authFetch, onForgotPassword }) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {};

    if (!oldPassword.trim()) {
      nextErrors.oldPassword = "Password lama wajib diisi.";
    }
    if (!newPassword.trim()) {
      nextErrors.newPassword = "Password baru wajib diisi.";
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = "Password baru minimal 8 karakter.";
    }
    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Konfirmasi password baru wajib diisi.";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword =
        "Konfirmasi password baru harus sama dengan password baru.";
    }

    setErrors(nextErrors);
    setSuccessMessage("");
    setSubmitError("");

    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await authFetch("/auth/change-password", {
        method: "POST",
        body: { oldPassword, newPassword, confirmPassword },
      });
      setSuccessMessage("Password berhasil diperbarui.");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      if (err.code === "WRONG_PASSWORD") {
        setErrors({ oldPassword: err.message });
      } else if (err.code === "GOOGLE_ACCOUNT") {
        setSubmitError(
          `${err.message} Gunakan tombol lupa password di bawah ini.`,
        );
      } else {
        setSubmitError(err.message || "Gagal memperbarui password.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <PasswordField
          id="old-password"
          label="Password Lama"
          value={oldPassword}
          onChange={(event) => {
            setOldPassword(event.target.value);
            setErrors((current) => ({ ...current, oldPassword: undefined }));
            setSuccessMessage("");
            setSubmitError("");
          }}
          error={errors.oldPassword}
          autoComplete="current-password"
        />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onForgotPassword}
            disabled={submitting}
            className="text-xs font-semibold text-primary transition-colors hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            Lupa password lama?
          </button>
        </div>

        <PasswordField
          id="new-password"
          label="Password Baru"
          value={newPassword}
          onChange={(event) => {
            setNewPassword(event.target.value);
            setErrors((current) => ({ ...current, newPassword: undefined }));
            setSuccessMessage("");
            setSubmitError("");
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
            setSubmitError("");
          }}
          error={errors.confirmPassword}
          autoComplete="new-password"
        />

        {submitError && <ErrorMessage>{submitError}</ErrorMessage>}
        {successMessage && <SuccessMessage>{successMessage}</SuccessMessage>}

        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className={BUTTON_SECONDARY}
          >
            Batal
          </button>
          <button type="submit" disabled={submitting} className={BUTTON_PRIMARY}>
            {submitting ? "Memproses..." : "Simpan Perubahan"}
          </button>
        </div>
      </form>
  );
}

function PasswordModal({
  open = true,
  session = 0,
  onClose,
  authFetch,
  onForgotPassword,
}) {
  return (
    <Modal
      open={open}
      title="Ubah Password"
      description="Ganti password akun untuk menjaga keamanan akunmu."
      onClose={onClose}
    >
      <PasswordModalForm
        key={session}
        onClose={onClose}
        authFetch={authFetch}
        onForgotPassword={onForgotPassword}
      />
    </Modal>
  );
}

function EmailModalForm({ onClose, currentEmail, authFetch, onEmailChanged }) {
  const [step, setStep] = useState("request");
  const [newEmail, setNewEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [otpError, setOtpError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const kirimOtp = async () => {
    const target = newEmail.trim();
    let nextError = "";

    if (!target) {
      nextError = "Email baru wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      nextError = "Format email tidak valid.";
    }

    setFieldError(nextError);
    setSubmitError("");
    setSuccessMessage("");

    if (nextError) return;

    setLoading(true);
    try {
      await authFetch("/auth/request-email-change", {
        method: "POST",
        body: { newEmail: target },
      });
      setStep("otp");
      setOtp("");
      setOtpError("");
      setSuccessMessage(`Kode OTP telah dikirim ke ${target}.`);
    } catch (err) {
      setSubmitError(err.message || "Gagal mengirim kode OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestSubmit = (event) => {
    event.preventDefault();
    kirimOtp();
  };

  const handleConfirmSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const kode = otp.trim();
    if (!/^\d{6}$/.test(kode)) {
      setOtpError("Kode OTP harus 6 digit angka.");
      setSubmitError("");
      return;
    }

    setOtpError("");
    setSubmitError("");
    setLoading(true);
    try {
      const data = await authFetch("/auth/confirm-email-change", {
        method: "POST",
        body: { otp: kode },
      });
      await onEmailChanged(data.email || newEmail.trim());
    } catch (err) {
      if (
        err.code === "INVALID_OTP" ||
        err.code === "OTP_EXPIRED" ||
        err.code === "OTP_NOT_FOUND"
      ) {
        setOtpError(err.message);
      } else {
        setSubmitError(err.message || "Gagal memperbarui email.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-4">
        <p className="text-sm font-medium leading-[1.5] text-black/50">
          Email Saat Ini
        </p>
        <p className="mt-1 break-words rounded-lg border border-black/10 px-3.5 py-2.5 text-sm font-semibold text-black">
          {currentEmail}
        </p>
      </div>

      {step === "request" ? (
        <form onSubmit={handleRequestSubmit} noValidate className="space-y-4">
          <TextField
            id="new-email"
            label="Email Baru"
            type="email"
            value={newEmail}
            onChange={(event) => {
              setNewEmail(event.target.value);
              setFieldError("");
              setSubmitError("");
              setSuccessMessage("");
            }}
            error={fieldError}
            placeholder="Masukkan alamat email baru"
            autoComplete="email"
            inputMode="email"
          />

          {submitError && <ErrorMessage>{submitError}</ErrorMessage>}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className={BUTTON_SECONDARY}
            >
              Batal
            </button>
            <button type="submit" disabled={loading} className={BUTTON_PRIMARY}>
              {loading ? "Memproses..." : "Kirim Kode OTP"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleConfirmSubmit} noValidate className="space-y-4">
          {successMessage && <SuccessMessage>{successMessage}</SuccessMessage>}

          <TextField
            id="email-otp"
            label="Kode OTP"
            type="text"
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value);
              setOtpError("");
              setSubmitError("");
            }}
            error={otpError}
            placeholder="Masukkan 6 digit kode OTP"
            autoComplete="one-time-code"
            inputMode="numeric"
          />

          {submitError && <ErrorMessage>{submitError}</ErrorMessage>}

          <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className={BUTTON_SECONDARY}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={kirimOtp}
              disabled={loading}
              className={BUTTON_SECONDARY}
            >
              Kirim Ulang
            </button>
            <button type="submit" disabled={loading} className={BUTTON_PRIMARY}>
              {loading ? "Memproses..." : "Konfirmasi Email"}
            </button>
          </div>
        </form>
      )}
    </>
  );
}

function EmailModal({
  open = true,
  session = 0,
  onClose,
  currentEmail,
  authFetch,
  onEmailChanged,
}) {
  return (
    <Modal
      open={open}
      title="Ubah Email"
      description="Perbarui alamat email yang terhubung dengan akunmu."
      onClose={onClose}
    >
      <EmailModalForm
        key={session}
        onClose={onClose}
        currentEmail={currentEmail}
        authFetch={authFetch}
        onEmailChanged={onEmailChanged}
      />
    </Modal>
  );
}

function HelpModal({ open = true, onClose }) {
  return (
    <Modal open={open} title="Pusat Bantuan" onClose={onClose}>
      <p className="text-sm font-medium leading-[1.6] text-black/70">
        Berikut panduan singkat menggunakan meeThink. Halaman bantuan lengkap
        akan tersedia di luar website ini.
      </p>

      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm font-medium leading-[1.6] text-black/70">
        <li>
          <strong className="text-black">Booking ruangan:</strong> pilih
          ruangan, tentukan jadwal, lalu selesaikan pembayaran sebelum batas
          waktu pembayaran berakhir.
        </li>
        <li>
          <strong className="text-black">Pembayaran:</strong> tersedia melalui
          VA bank, QRIS, GoPay, ShopeePay, dan DANA. Tiket menjadi aktif
          setelah pembayaran berhasil.
        </li>
        <li>
          <strong className="text-black">Tiket &amp; check-in:</strong> tiket
          dan QR check-in dapat dilihat di Tiket Saya. Tunjukkan QR kepada
          petugas saat tiba di lokasi.
        </li>
        <li>
          <strong className="text-black">Mee Food:</strong> pesan makanan dari
          menu setelah check-in, lalu bayar melalui QRIS atau tunai.
        </li>
      </ul>

      <div className="mt-4 rounded-lg border border-black/10 px-4 py-3">
        <p className="text-xs font-medium leading-[1.5] text-black/50">
          Email Bantuan
        </p>
        <a
          href="mailto:supportmeethink@gmail.com"
          className="mt-0.5 inline-block break-all text-sm font-semibold text-primary hover:underline"
        >
          supportmeethink@gmail.com
        </a>
        <p className="mt-2 text-xs font-medium leading-[1.5] text-black/50">
          Tim kami akan membalas pada hari kerja.
        </p>
      </div>

      <div className="mt-5 flex justify-end">
        <button type="button" onClick={onClose} className={BUTTON_SECONDARY}>
          Tutup
        </button>
      </div>
    </Modal>
  );
}

// Popup konfirmasi tengah: gambar di tengah, judul + teks di bawahnya,
// lalu tombol Batal/Konfirmasi sebaris yang masing-masing selebar
// setengah popup. Dipakai bergantian untuk konfirmasi lain (hapus akun,
// dll.) dengan gambar/judul/pesan berbeda.
function ConfirmationModal({
  image,
  imageAlt = "",
  title,
  message,
  confirmLabel,
  cancelLabel = "Batal",
  danger = false,
  onClose,
  onConfirm,
  loading = false,
  error = "",
  open = true,
}) {
  const { mounted, visible } = usePopupTransition(open);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const confirmClass = danger
    ? "inline-flex flex-1 items-center justify-center rounded-full bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600/30 disabled:cursor-not-allowed disabled:opacity-60"
    : "inline-flex flex-1 items-center justify-center rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-deep-purple focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60";

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      } ${open ? "" : "pointer-events-none"}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pengaturan-modal-title"
        className={`relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-black/10 bg-white p-6 text-center transition-all duration-200 ${
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-[.98] opacity-0"
        }`}
      >
        {image && (
          <img
            src={image}
            alt={imageAlt}
            className="mx-auto h-auto w-48"
            draggable="false"
          />
        )}

        <h2
          id="pengaturan-modal-title"
          className="m-0 mt-2 text-xl font-bold leading-[1.3] tracking-tight text-black"
        >
          {title}
        </h2>

        <p className="mt-2 text-sm font-medium leading-[1.6] text-black/50">
          {message}
        </p>

        {error && (
          <div className="mt-4">
            <ErrorMessage>{error}</ErrorMessage>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-black/10 bg-white px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={confirmClass}
          >
            {loading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function LogoutModal({ open = true, onClose, onConfirm, loading }) {
  return (
    <ConfirmationModal
      open={open}
      image={logoutImage}
      title="Logout Account"
      message="Apakah kamu yakin ingin keluar dari akun?"
      confirmLabel="Logout"
      onClose={onClose}
      onConfirm={onConfirm}
      loading={loading}
    />
  );
}

function DeleteAccountModal({ open = true, onClose, onConfirm, loading, error }) {
  return (
    <ConfirmationModal
      open={open}
      image={hapusAkunImage}
      title="Hapus Akun"
      message={
        <>
          Penghapusan akun bersifat permanen dan tidak dapat dibatalkan.
          Seluruh informasi yang terkait dengan akunmu akan ikut terhapus.{" "}
          <span className="font-semibold text-red-700">
            Pastikan kamu benar-benar yakin sebelum melanjutkan tindakan ini.
          </span>
        </>
      }
      confirmLabel="Hapus Akun"
      danger
      onClose={onClose}
      onConfirm={onConfirm}
      loading={loading}
      error={error}
    />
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
  const { user, logout, authFetch, refreshSession } = useAuth();
  const [activeModal, setActiveModal] = useState(null);
  const [modalSession, setModalSession] = useState(0);
  const [notice, setNotice] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const currentEmail = user?.email || "-";

  const openModal = (modal) => {
    setModalSession((s) => s + 1);
    setNotice("");
    setDeleteError("");
    setActiveModal(modal);
  };

  const closeModal = () => setActiveModal(null);

  const handleForgotPassword = () => {
    setActiveModal(null);
    navigate("/verifikasi-email?mode=reset", {
      state: { email: user?.email || "" },
    });
  };

  const handleEmailChanged = async (newEmail) => {
    await refreshSession().catch(() => null);
    setActiveModal(null);
    setNotice(`Email berhasil diperbarui ke ${newEmail}.`);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      setActiveModal(null);
      navigate("/login", { replace: true });
    }
  };

  const handleDeleteAccount = async () => {
    if (deletingAccount) return;
    setDeletingAccount(true);
    setDeleteError("");
    try {
      await authFetch("/auth/account", { method: "DELETE" });
      await logout().catch(() => null);
      setDeletingAccount(false);
      navigate("/login", { replace: true });
    } catch (err) {
      setDeleteError(err.message || "Gagal menghapus akun. Silakan coba lagi.");
      setDeletingAccount(false);
    }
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

      <PasswordModal
        session={modalSession}
        open={activeModal === "password"}
        onClose={closeModal}
        authFetch={authFetch}
        onForgotPassword={handleForgotPassword}
      />
      <EmailModal
        session={modalSession}
        open={activeModal === "email"}
        onClose={closeModal}
        currentEmail={currentEmail}
        authFetch={authFetch}
        onEmailChanged={handleEmailChanged}
      />
      <HelpModal open={activeModal === "help"} onClose={closeModal} />
      <LogoutModal
        open={activeModal === "logout"}
        onClose={closeModal}
        onConfirm={handleLogout}
        loading={loggingOut}
      />
      <DeleteAccountModal
        open={activeModal === "delete"}
        onClose={closeModal}
        onConfirm={handleDeleteAccount}
        loading={deletingAccount}
        error={deleteError}
      />
    </section>
  );
}
