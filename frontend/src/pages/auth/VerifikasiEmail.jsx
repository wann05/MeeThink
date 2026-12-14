import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import logo from "../../assets/img/logo-meethink.png";
import authImage from "../../assets/img/auth-image.png";
import { useAuth } from "../../context/authContext.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function VerifikasiEmail() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { sendOtp, forgotPassword, verifyOtp, verifyResetOtp } = useAuth();

  const mode = searchParams.get("mode") === "reset" ? "reset" : "register";
  const emailAwal = searchParams.get("email") || location.state?.email || "";
  const baruKirim = searchParams.get("sent") === "1";

  const [email, setEmail] = useState(emailAwal);
  const [emailTerkirim, setEmailTerkirim] = useState(
    mode === "register" && Boolean(emailAwal),
  );
  const [code, setCode] = useState(["", "", "", ""]);
  const [errors, setErrors] = useState({});
  const [info, setInfo] = useState(location.state?.info || "");
  const [cooldown, setCooldown] = useState(
    mode === "register" && emailAwal && baruKirim ? 60 : 0,
  );
  const [sending, setSending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(
      () => setCooldown((value) => (value <= 1 ? 0 : value - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (emailTerkirim) inputs.current[0]?.focus();
  }, [emailTerkirim]);

  function validasiEmail() {
    const emailBersih = email.trim();

    if (!emailBersih) {
      setErrors({ email: "Email wajib diisi." });
      return false;
    }
    if (!EMAIL_PATTERN.test(emailBersih)) {
      setErrors({ email: "Format email tidak valid." });
      return false;
    }

    setErrors({});
    return true;
  }

  async function kirimKode() {
    const emailBersih = email.trim();
    setInfo("");
    setSending(true);

    try {
      if (mode === "reset") await forgotPassword(emailBersih);
      else await sendOtp(emailBersih);

      setEmailTerkirim(true);
      setCode(["", "", "", ""]);
      setCooldown(60);
      setInfo(`Kode OTP telah dikirim ke ${emailBersih}.`);
    } catch (err) {
      if (err.code === "OTP_COOLDOWN") {
        const detik = /Tunggu (\d+) detik/.exec(err.message || "");
        setCooldown(detik ? Number(detik[1]) : 60);
        setEmailTerkirim(true);
        setInfo(err.message);
      } else if (
        err.code === "EMAIL_NOT_FOUND" ||
        err.code === "EMAIL_NOT_VERIFIED"
      ) {
        setErrors({ email: err.message });
      } else {
        setErrors({ general: err.message || "Gagal mengirim kode OTP." });
      }
    } finally {
      setSending(false);
    }
  }

  function handleEmailSubmit(event) {
    event.preventDefault();
    if (!validasiEmail()) return;
    kirimKode();
  }

  function handleResend() {
    if (cooldown > 0 || sending) return;
    if (!validasiEmail()) return;
    kirimKode();
  }

  function handleGantiEmail() {
    setEmailTerkirim(false);
    setCode(["", "", "", ""]);
    setCooldown(0);
    setErrors({});
    setInfo("");
  }

  function handleChange(index, value) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setCode((current) =>
      current.map((item, position) => (position === index ? digit : item)),
    );
    setErrors((current) => ({ ...current, otp: undefined }));
    if (digit && index < 3) inputs.current[index + 1]?.focus();
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

  function handlePaste(event) {
    const text = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);

    if (!text) return;
    event.preventDefault();

    const next = ["", "", "", ""];
    text.split("").forEach((digit, index) => {
      next[index] = digit;
    });
    setCode(next);
    setErrors((current) => ({ ...current, otp: undefined }));
    inputs.current[Math.min(text.length, 3)]?.focus();
  }

  async function handleVerify(event) {
    event.preventDefault();
    setErrors({});
    setInfo("");

    const otp = code.join("");
    if (!/^\d{4}$/.test(otp)) {
      setErrors({ otp: "Masukkan 4 digit kode OTP." });
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "reset") {
        const data = await verifyResetOtp({
          email: email.trim(),
          otp,
        });
        navigate("/forgot-password", {
          state: { email: data.email || email.trim(), otp },
          replace: true,
        });
      } else {
        const data = await verifyOtp({ email: email.trim(), otp });
        navigate(data.redirectTo || "/verifikasi-sukses", { replace: true });
      }
    } catch (err) {
      if (err.code === "EMAIL_VERIFIED" && mode === "register") {
        navigate("/login", { replace: true });
      } else if (err.code === "OTP_EXPIRED") {
        setErrors({
          otp: "Kode OTP sudah kedaluwarsa. Silakan kirim ulang.",
        });
      } else if (err.code === "INVALID_OTP" || err.code === "OTP_NOT_FOUND") {
        setErrors({ otp: err.message });
      } else {
        setErrors({ general: err.message || "Verifikasi gagal." });
      }
    } finally {
      setSubmitting(false);
    }
  }

  const judul =
    mode === "reset" ? "Atur Ulang Kata Sandi" : "Verifikasi Akunmu";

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

      {/* VERIFIKASI */}
      <section className="flex min-h-0 overflow-y-auto overscroll-contain px-6 bg-white py-14">
        <div className="m-auto w-full max-w-90">
          {/* Logo khusus HP/tablet: panel branding (tempat logo semula) disembunyikan di <lg */}
          <img
            src={logo}
            alt="meeThink"
            className="mx-auto mb-8 block h-auto w-[130px] lg:hidden"
          />
          <h2 className="m-0 mb-5 text-center text-4xl font-bold leading-tight text-black">
            {judul}
          </h2>
          <p className="mx-auto m-0 w-full text-center font-medium text-sm text-black/50">
            {emailTerkirim
              ? "Kode verifikasi 4 digit telah dikirim ke email kamu. Masukkan kode tersebut untuk melanjutkan."
              : "Masukkan email terdaftar. Kami akan mengirim kode verifikasi 4 digit."}
          </p>

          {!emailTerkirim && (
            <form className="mt-8" onSubmit={handleEmailSubmit}>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="verifikasi-email"
                  className="text-sm text-left font-medium text-black/70"
                >
                  Email
                </label>
                <input
                  id="verifikasi-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Alamat Email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setErrors((current) => ({
                      ...current,
                      email: undefined,
                      general: undefined,
                    }));
                  }}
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

              {errors.general && (
                <p className="m-0 mt-4 text-left text-[12px] text-red-500">
                  {errors.general}
                </p>
              )}

              <button
                type="submit"
                disabled={sending}
                className="mt-8 mb-3 h-10 w-full rounded-full bg-bright-purple text-sm font-medium text-white hover:bg-[#4A38C9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? "Mengirim..." : "Kirim Kode OTP"}
              </button>
            </form>
          )}

          {emailTerkirim && (
            <form className="mt-8" onSubmit={handleVerify}>
              <p className="m-0 mb-4 text-center text-[12px] text-[#777777]">
                Dikirim ke{" "}
                <span className="font-semibold text-black">{email.trim()}</span>
              </p>

              <div className="flex justify-center gap-3">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      inputs.current[index] = element;
                    }}
                    aria-label={`Digit ${index + 1}`}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={1}
                    value={digit}
                    onChange={(event) =>
                      handleChange(index, event.target.value)
                    }
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={handlePaste}
                    className={`h-14 w-14 rounded-xl border bg-white text-center text-[22px] font-bold text-black outline-none ${
                      errors.otp
                        ? "border-red-400 focus:border-red-500"
                        : "border-[#D9D9D9] focus:border-[#5A45E0]"
                    }`}
                  />
                ))}
              </div>

              {errors.otp && (
                <p className="m-0 mt-3 text-center text-[12px] text-red-500">
                  {errors.otp}
                </p>
              )}

              {info && (
                <p className="m-0 mt-3 text-center text-[12px] text-[#5A45E0]">
                  {info}
                </p>
              )}

              {errors.general && (
                <p className="m-0 mt-3 text-center text-[12px] text-red-500">
                  {errors.general}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-8 mb-3 h-10 w-full rounded-full bg-bright-purple text-sm font-medium text-white hover:bg-[#4A38C9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting
                  ? "Memverifikasi..."
                  : mode === "reset"
                    ? "Lanjutkan"
                    : "Verifikasi Akun"}
              </button>
            </form>
          )}

          {emailTerkirim && (
            <div className="mt-5 flex items-center justify-between gap-3">
              <p className="m-0 text-left text-[12px] text-[#777777]">
                Tidak menerima kode?{" "}
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={cooldown > 0 || sending}
                  className="font-semibold text-[#5A45E0] underline disabled:cursor-not-allowed disabled:text-[#B3B3B3] disabled:no-underline"
                >
                  {cooldown > 0
                    ? `Kirim ulang dalam ${cooldown} detik`
                    : sending
                      ? "Mengirim..."
                      : "Kirim ulang"}
                </button>
              </p>
              <button
                type="button"
                onClick={handleGantiEmail}
                className="shrink-0 text-[12px] font-semibold text-[#5A45E0] underline"
              >
                Ganti email
              </button>
            </div>
          )}

          <p className="m-0 mt-5 text-left text-[12px] text-[#777777]">
            <Link
              to="/login"
              className="font-semibold text-[#5A45E0] underline"
            >
              Kembali ke halaman masuk
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
