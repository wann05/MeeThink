import { cwd } from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), "VITE_");

  // Target proxy /api ke backend. Browser selalu memanggil API secara
  // same-origin lewat /api (lihat VITE_API_URL=/api di .env), sehingga
  // cookie refresh bersifat first-party dan tetap terkirim setelah reload
  // di localhost (laptop) maupun IP LAN (HP) — tanpa ini cookie
  // SameSite=Lax tidak ikut pada fetch cross-site dan sesi hilang saat refresh.
  let apiTarget = "http://localhost:3000";
  if (env.VITE_API_URL?.startsWith("http")) {
    try {
      apiTarget = new URL(env.VITE_API_URL).origin;
    } catch {
      // abaikan URL tidak valid, pakai default localhost:3000
    }
  }

  const proxy = {
    "/api": {
      target: apiTarget,
      changeOrigin: true,
    },
  };

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ["react", "react-dom"],
    },
    server: { proxy },
    preview: { proxy },
  };
});
