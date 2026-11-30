import { useRef, useState } from "react";
import logo from "../../assets/img/logo-meethink.png";
import authImage from "../../assets/img/auth-image.png";

export default function VerifikasiEmail() {
  const [code, setCode] = useState(["", "", "", ""]);
  const inputs = useRef([]);

  function handleChange(index, value) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setCode((current) =>
      current.map((item, position) => (position === index ? digit : item)),
    );
    if (digit && index < 3) inputs.current[index + 1]?.focus();
  }

  function handleKeyDown(index, event) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  }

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

      {/* VERIFIKASI */}
      <section className="flex min-h-[560px] items-center justify-center px-6 bg-white py-14 lg:min-h-screen">
        <div className="w-full max-w-90">
          <h2 className="m-0 mb-5 text-center text-4xl font-bold leading-tight text-black">
            Verifikasi Akunmu
          </h2>
          <p className="mx-auto m-0 w-full text-center font-medium text-sm text-black/50">
            Kode verifikasi 6 digit telah dikirim ke email kamu. Masukkan kode
            tersebut untuk melanjutkan.
          </p>

          <form className="mt-8" onSubmit={(event) => event.preventDefault()}>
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
                  onChange={(event) => handleChange(index, event.target.value)}
                  onKeyDown={(event) => handleKeyDown(index, event)}
                  className="h-14 w-14 rounded-xl border border-[#D9D9D9] bg-white text-center text-[22px] font-bold text-black outline-none focus:border-[#5A45E0]"
                />
              ))}
            </div>

            <button
              type="submit"
              className="mt-8 mb-3 h-10 w-full rounded-full bg-bright-purple text-sm font-medium text-white hover:bg-[#4A38C9]"
            >
              Verifikasi Akun
            </button>
          </form>

          <p className="m-0 mt-5 text-left text-[12px] text-[#777777]">
            Tidak menerima kode?{" "}
            <button
              type="button"
              className="font-semibold text-[#5A45E0] underline"
            >
              Kirim ulang
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
