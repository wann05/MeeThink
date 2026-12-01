import { useState } from "react";
import { Icon } from "@iconify/react";
import { Link } from "react-router-dom";
import logo from "../../assets/img/logo-meethink.png";
import authImage from "../../assets/img/auth-image.png";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="grid min-h-screen w-full grid-cols-1 font-sans text-black lg:grid-cols-[49%_51%]">
      <section className="flex min-h-[420px] flex-col overflow-hidden bg-[#F6F6F6] px-6 pt-10 sm:px-[52px] lg:min-h-screen lg:py-12 lg:pb-0">
        <div className="flex justify-end">
          <img src={logo} alt="meeThink" className="h-auto w-[130px]" />
        </div>

        <div className="relative z-10 mt-12">
          <h1 className="m-0 text-[54px] font-bold leading-[1.12] tracking-tight text-black text-left">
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
            className="block w-full max-w-[450px] object-contain object-bottom"
          />
        </div>
      </section>

      {/* REGISTER */}
      <section className="flex min-h-[560px] items-center justify-center px-6 bg-white py-14 lg:min-h-screen">
        <div className="w-full max-w-90">
          <h2 className="m-0 mb-3 text-center text-4xl font-bold leading-tight text-black">
            Selamat Datang!
          </h2>
          <p className="m-0 text-center font-medium text-sm text-black/50">
            Buat akun dan mulai aktivitasmu
          </p>

          <form
            className="mt-8 flex flex-col gap-4"
            onSubmit={(event) => event.preventDefault()}
          >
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
                className="h-10 w-full rounded-full border border-[#D9D9D9] bg-white px-4 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] focus:border-[#5A45E0]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-email"
                className="text-sm text-left font-medium text-black/70"
              >
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Alamat Email"
                className="h-10 w-full rounded-full border border-[#D9D9D9] bg-white px-4 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] focus:border-[#5A45E0]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-password"
                className="text-sm text-left font-medium text-black/70"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Kata Sandi"
                  className="h-10 w-full rounded-full border border-[#D9D9D9] bg-white pl-4 pr-10 text-[13px] text-black outline-none placeholder:text-[#9A9A9A] focus:border-[#5A45E0]"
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
            </div>

            <button
              type="submit"
              className="mt-1 h-10 w-full rounded-full bg-[#5A45E0] text-sm font-medium text-white hover:bg-[#4A38C9]"
            >
              Daftar
            </button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E5E5E5]" />
            <span className="text-[12px] text-[#888888]">Atau</span>
            <span className="h-px flex-1 bg-[#E5E5E5]" />
          </div>

          <button
            type="button"
            className="mt-5 mb-3 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-black/25 bg-white text-sm font-medium text-[#333333] hover:bg-[#FAFAFA]"
          >
            <Icon icon="logos:google-icon" className="h-4 w-4" />
            Daftar dengan Google
          </button>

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
