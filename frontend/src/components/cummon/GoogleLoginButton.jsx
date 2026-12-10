import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

let muatScriptPromise = null;
let gisSiap = false;
let callbackAktif = null;

function muatScript() {
  if (muatScriptPromise) return muatScriptPromise;

  muatScriptPromise = new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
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

function siapkanGis() {
  if (gisSiap) return;

  window.google.accounts.id.initialize({
    client_id: CLIENT_ID,
    callback: (response) => {
      if (response?.credential) callbackAktif?.(response.credential);
    },
  });
  gisSiap = true;
}

export default function GoogleLoginButton({
  onCredential,
  text = "continue_with",
}) {
  const containerRef = useRef(null);
  const callbackRef = useRef(onCredential);
  const [status, setStatus] = useState(CLIENT_ID ? "memuat" : "kosong");

  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!CLIENT_ID || !containerRef.current) return undefined;

    let aktif = true;
    callbackAktif = (credential) => callbackRef.current?.(credential);

    muatScript()
      .then(() => {
        if (!aktif || !containerRef.current) return;
        siapkanGis();
        const lebar = Math.min(
          Math.max(containerRef.current.clientWidth || 360, 200),
          360,
        );
        containerRef.current.innerHTML = "";
        window.google.accounts.id.renderButton(containerRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text,
          logo_alignment: "left",
          width: lebar,
        });
        setStatus("siap");
      })
      .catch(() => {
        if (aktif) setStatus("gagal");
      });

    return () => {
      aktif = false;
      callbackAktif = null;
    };
  }, [text]);

  if (!CLIENT_ID) {
    return (
      <button
        type="button"
        disabled
        className="mt-5 mb-3 flex h-10 w-full items-center justify-center gap-2 rounded-full border border-black/25 bg-white text-sm font-medium text-[#333333] opacity-60"
      >
        <Icon icon="logos:google-icon" className="h-4 w-4" />
        Google Login belum dikonfigurasi
      </button>
    );
  }

  return (
    <div className="mt-5 mb-3 flex min-h-10 w-full flex-col items-center justify-center gap-2">
      <div ref={containerRef} className="flex w-full justify-center" />
      {status === "gagal" && (
        <p className="m-0 text-center text-[12px] text-red-500">
          Gagal memuat Google Login. Muat ulang halaman.
        </p>
      )}
    </div>
  );
}
