import { useCallback, useState } from "react";
import { Icon } from "@iconify/react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/img/logo-meethink.png";
import authImage from "../../assets/img/auth-image.png";
import GoogleLoginButton from "../../components/cummon/GoogleLoginButton.jsx";
import { useAuth } from "../../context/authContext.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register, loginGoogle } = useAuth();

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setGeneralError("");
  }

  function validate() {
    const next = {};
    const email = form.email.trim();

    if (!form.name.trim()) next.name = "Nama wajib diisi.";
    if (!email) next.email = "Email wajib diisi.";
    else if (!EMAIL_PATTERN.test(email)) next.email = "Format email tidak valid.";
    if (!form.password) next.password = "Kata sandi wajib diisi.";
    else if (form.password.length < 8)
      next.password = "Kata sandi minimal 8 karakter.";
    if (!form.confirmPassword) {
      next.confirmPassword = "Konfirmasi kata sandi wajib diisi.";
    } else if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Konfirmasi kata sandi tidak cocok.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setGeneralError("");

    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      navigate(
        `/verifikasi-email?mode=register&email=${encodeURIComponent(
          form.email.trim(),
        )}&sent=1`,
        { replace: true },
      );
    } catch (err) {
      if (err.code === "EMAIL_TAKEN") {
        setErrors((current) => ({ ...current, email: err.message }));
      } else {
        setGeneralError(err.message || "Registrasi gagal. Silakan coba lagi.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  const handleGoogleCredential = useCallback(
    async (credential) => {
      setGeneralError("");
      setSubmitting(true);
      try {
        const data = await loginGoogle(credential);
        navigate(data.redirectTo || "/", { replace: true });
      } catch (err) {
        setGeneralError(
          err.message || "Daftar dengan Google gagal. Silakan coba lagi.",
        );
      } finally {
        setSubmitting(false);
      }
    },
    [loginGoogle, navigate],
  );

  return (
    <div className="grid h-screen supports-[height:100dvh]:h-dvh w-full grid-cols-1 grid-rows-[minmax(0,1fr)] overflow-hidden font-sans text-black lg:grid-cols-[49%_51%]">
      {/* Panel gambar + tulisan: disembunyikan di HP/tablet (<lg) agar hanya form yang tampil */}
      <section className="hidden min-h-[420px] flex-col overflow-hidden bg-[#F6F6F6] px-6 pt-10 sm:px-[52px] lg:flex lg:min-h-screen lg:py-12 lg:pb-0">
        <div className="flex justify-end">
          <img src={logo} alt="meeThink" className="h-auto w-[130px]" />
        </div>

        <div className="relative z-10 mt-12">
          <h1 className="m-0 text-[40px] font-bold leading-[1.12] tracking-tight text-black text-left min-[1440px]:text-[54px]">
            Your <span className="text-light-purple">Space</span>,
            <br />
            Your <span className="text-light-purple">Ideas</span>.
          </h1>

          <p className="m-0 mt-4 text-[15px] leading-relaxed text-[#555555] text-left">
            Tempat untuk fokus, berdiskusi, dan berkembang.
          </p>
        </div>

        <div className="mt-auto hidden justify-center md:flex">
          <img
            src={authImage}
            alt="Seseorang sedang belajar menggunakan laptop"
            className="block w-full max-w-[340px] object-contain object-bottom min-[1600px]:max-w-[450px]"
          />
        </div>
      </section>

      {/* REGISTER */}
      <section className="flex min-h-0 overflow-y-auto overscroll-contain px-6 bg-white py-14">
        <div className="m-auto w-full max-w-90">
          {/* Logo khusus HP/tablet: panel branding (tempat logo semula) disembunyikan di <lg */}
          <img
            src={logo}
            alt="meeThink"
            className="mx-auto mb-8 block h-auto w-[130px] lg:hidden"
          />
          <h2 className="m-0 mb-3 text-center text-4xl font-bold leading-tight text-black">
            Selamat Datang!
          </h2>
          <p className="m-0 text-center font-medium text-sm text-black/50">
            Buat akun dan mulai aktivitasmu
          </p>

          <form className="mt-8 flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-name"
                className="text-sm text-left font-medium text-black/70"
              >
                Nama
              </label>
              <input
                id="register-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Nama"
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                className={`h-10 w-full rounded-full border bg-white px-4 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] ${
                  errors.name
                    ? "border-red-400 focus:border-red-500"
                    : "border-[#D9D9D9] focus:border-[#5A45E0]"
                }`}
              />
              {errors.name && (
                <p className="m-0 text-left text-[12px] text-red-500">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-email"
                className="text-sm text-left font-medium text-black/70"
              >
                Email
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Alamat Email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                className={`h-10 w-full rounded-full border bg-white px-4 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] ${
                  errors.email
                    ? "border-red-400 focus:border-red-500"
                    : "border-[#D9D9D9] focus:border-[#5A45E0]"
                }`}
              />
              {errors.email && (
                <p className="m-0 text-left text-[12px] text-red-500">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-password"
                className="text-sm text-left font-medium text-black/70"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Kata Sandi"
                  value={form.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  aria-invalid={Boolean(errors.password)}
                  className={`h-10 w-full rounded-full border bg-white pl-4 pr-10 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] ${
                    errors.password
                      ? "border-red-400 focus:border-red-500"
                      : "border-[#D9D9D9] focus:border-[#5A45E0]"
                  }`}
                />
                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-[#777777]"
                >
                  <Icon
                    icon={showPassword ? "bx:hide" : "bx:show"}
                    className="h-[17px] w-[17px]"
                  />
                </button>
              </div>
              {errors.password && (
                <p className="m-0 text-left text-[12px] text-red-500">
                  {errors.password}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-confirm"
                className="text-sm text-left font-medium text-black/70"
              >
                Konfirmasi Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="register-confirm"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Konfirmasi Kata Sandi"
                  value={form.confirmPassword}
                  onChange={(event) =>
                    updateField("confirmPassword", event.target.value)
                  }
                  aria-invalid={Boolean(errors.confirmPassword)}
                  className={`h-10 w-full rounded-full border bg-white pl-4 pr-10 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] ${
                    errors.confirmPassword
                      ? "border-red-400 focus:border-red-500"
                      : "border-[#D9D9D9] focus:border-[#5A45E0]"
                  }`}
                />
                <button
                  type="button"
                  aria-label={
                    showConfirm
                      ? "Sembunyikan konfirmasi kata sandi"
                      : "Tampilkan konfirmasi kata sandi"
                  }
                  aria-pressed={showConfirm}
                  onClick={() => setShowConfirm((value) => !value)}
                  className="absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center text-[#777777]"
                >
                  <Icon
                    icon={showConfirm ? "bx:hide" : "bx:show"}
                    className="h-[17px] w-[17px]"
                  />
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="m-0 text-left text-[12px] text-red-500">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {generalError && (
              <p className="m-0 text-left text-[12px] text-red-500">
                {generalError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 h-10 w-full rounded-full bg-[#5A45E0] text-sm font-medium text-white hover:bg-[#4A38C9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Memproses..." : "Daftar"}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E5E5E5]" />
            <span className="text-[12px] text-[#888888]">Atau</span>
            <span className="h-px flex-1 bg-[#E5E5E5]" />
          </div>

          <GoogleLoginButton
            onCredential={handleGoogleCredential}
            text="signup_with"
          />

          <p className="m-0 mt-5 text-left text-[12px] text-[#777777]">
            Sudah punya akun?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#5A45E0] underline"
            >
              Masuk
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
