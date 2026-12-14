import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../assets/img/logo-meethink.png";
import authImage from "../../assets/img/auth-image.png";
import successImage from "../../assets/img/verification-success.png";

export default function VerifikasiSukses() {
  const [countdown, setCountdown] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    if (countdown <= 0) {
      navigate("/", { replace: true });
      return undefined;
    }

    const timer = setTimeout(
      () => setCountdown((value) => (value <= 1 ? 0 : value - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [countdown, navigate]);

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

      {/* VERIFIKASI BERHASIL */}
      <section className="flex min-h-0 overflow-y-auto overscroll-contain px-6 bg-white py-14">
        <div className="m-auto w-full max-w-90">
          {/* Logo khusus HP/tablet: panel branding (tempat logo semula) disembunyikan di <lg */}
          <img
            src={logo}
            alt="meeThink"
            className="mx-auto mb-8 block h-auto w-[130px] lg:hidden"
          />
          <h2 className="m-0 text-center text-4xl font-bold leading-tight text-black">
            Verifikasi Berhasil
          </h2>

          <img
            src={successImage}
            alt="Ilustrasi verifikasi berhasil"
            className="mx-auto mb-6 mt-8 block w-[200px] h-auto"
          />

          <p className="mx-auto m-0 mt-6 w-full text-center font-medium text-sm text-black/50">
            Email kamu berhasil diverifikasi. Akun meeThink-mu sudah siap
            digunakan. Yuk, mulai aktivitasmu!
          </p>

          <p className="m-0 mt-3 text-center text-[12px] text-[#777777]">
            Dialihkan ke halaman utama dalam{" "}
            <span className="font-semibold text-[#5A45E0]">{countdown}</span>{" "}
            detik.
          </p>

          <Link
            to="/"
            className="mt-8 flex h-10 w-full items-center justify-center rounded-full bg-[#5A45E0] text-sm font-medium text-white hover:bg-[#4A38C9]"
          >
            Kembali ke halaman utama
          </Link>
        </div>
      </section>
    </div>
  );
}
