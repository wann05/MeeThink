import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

let muatScriptPromise = null;
let tokenClient = null;
let callbackAktif = null;
let callbackErrorAktif = null;

function muatScript() {
  if (muatScriptPromise) return muatScriptPromise;

  muatScriptPromise = new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      resolve();
      return;
    }

    const existing = document.getElementById("google-gsi");
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = "google-gsi";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject();
    document.head.appendChild(script);
  });

  return muatScriptPromise;
}

// Token Client membuka popup OAuth Google (pemilih akun) dari tombol
// buatan kita sendiri; tombol bawaan Google (renderButton) tidak dipakai,
// jadi teksnya bisa memakai font website (Gilroy/font-sans).
function siapkanTokenClient() {
  if (tokenClient) return tokenClient;

  tokenClient = window.google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: "openid profile email",
    callback: (response) => {
      if (response?.access_token) {
        callbackAktif?.(response.access_token);
      } else {
        callbackErrorAktif?.(response?.error || "");
      }
    },
  });
  return tokenClient;
}

const LABEL_TOMBOL = {
  signin_with: "Login dengan Google",
  signup_with: "Mendaftar dengan Google",
  continue_with: "Lanjutkan dengan Google",
};

export default function GoogleLoginButton({
  onCredential,
  text = "continue_with",
}) {
  const callbackRef = useRef(onCredential);
  const [status, setStatus] = useState(CLIENT_ID ? "memuat" : "kosong");
  const [pesanError, setPesanError] = useState("");

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!CLIENT_ID) return undefined;

    let aktif = true;
    callbackAktif = (accessToken) => callbackRef.current?.(accessToken);
    callbackErrorAktif = (error) => {
      if (!aktif) return;
      setPesanError(
        error === "popup_closed"
          ? "Login dengan Google dibatalkan."
          : error === "access_denied"
            ? "Akses login Google ditolak."
            : "Login dengan Google gagal. Silakan coba lagi.",
      );
    };

    muatScript()
      .then(() => {
        if (!aktif) return;
        siapkanTokenClient();
        setStatus("siap");
      })
      .catch(() => {
        if (aktif) setStatus("gagal");
      });

    return () => {
      aktif = false;
      callbackAktif = null;
      callbackErrorAktif = null;
    };
  }, []);

  if (!CLIENT_ID) {
    return (
      <button
        type="button"
        disabled
        className="mt-5 mb-3 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-black/25 bg-white font-sans text-sm font-medium text-[#333333] opacity-60"
      >
        <Icon icon="logos:google-icon" className="h-4 w-4" />
        Google Login belum dikonfigurasi
      </button>
    );
  }

  return (
    <div className="mt-5 mb-3 w-full">
      <button
        type="button"
        disabled={status !== "siap"}
        onClick={() => {
          setPesanError("");
          tokenClient?.requestAccessToken();
        }}
        className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-black/25 bg-white font-sans text-sm font-medium text-[#333333] transition-colors hover:border-black/40 hover:bg-black/[0.02] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Icon icon="logos:google-icon" className="h-5 w-5" />
        {LABEL_TOMBOL[text] || LABEL_TOMBOL.continue_with}
      </button>
      {status === "gagal" ? (
        <p className="m-0 mt-2 text-center text-[12px] text-red-500">
          Gagal memuat Google Login. Muat ulang halaman.
        </p>
      ) : pesanError ? (
        <p className="m-0 mt-2 text-center text-[12px] text-red-500">
          {pesanError}
        </p>
      ) : null}
    </div>
  );
}
