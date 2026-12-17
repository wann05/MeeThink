import { useEffect, useRef, useState } from "react";

/**
 * Transisi masuk/keluar popup berbasis state `present` (boolean).
 * - present berubah ke true: mounted=true (fase "entering"), lalu pada
 *   frame berikutnya menjadi "entered" sehingga CSS transition berjalan.
 * - present berubah ke false: fase "exiting" (±duration ms) dengan
 *   konten terakhir tetap ter-render, lalu unmount.
 * Komponen harus selalu di-render oleh parent dengan present sesuai
 * visibilitas yang diinginkan agar animasi keluar bisa berjalan.
 */
export function usePopupTransition(present, duration = 200) {
  const [phase, setPhase] = useState(present ? "entering" : "exited");
  const hasMountedPresentRef = useRef(present);

  useEffect(() => {
    let raf1;
    let raf2;
    let timer;

    if (present) {
      hasMountedPresentRef.current = true;
      raf1 = requestAnimationFrame(() => {
        setPhase((current) => (current === "entered" ? "entered" : "entering"));
        raf2 = requestAnimationFrame(() => setPhase("entered"));
      });
    } else if (hasMountedPresentRef.current) {
      raf1 = requestAnimationFrame(() => setPhase("exiting"));
      timer = setTimeout(() => {
        cancelAnimationFrame(raf1);
        hasMountedPresentRef.current = false;
        setPhase("exited");
      }, duration);
    }

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(timer);
    };
  }, [present, duration]);

  return { mounted: phase !== "exited", visible: phase === "entered" };
}

/** Nilai terakhir yang non-null; dipakai agar konten popup tidak hilang mendadak saat parent mengosongkan target pada saat animasi keluar. */
export function useRetainedValue(value) {
  const [retained, setRetained] = useState(value);
  if (value != null && value !== retained) {
    setRetained(value);
  }
  return value ?? retained;
}
