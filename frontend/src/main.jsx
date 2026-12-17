import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import "./index.css";

import PublicLayout from "./layouts/PublicLayout.jsx";
import UserLayout from "./layouts/UserLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import Beranda from "./pages/public/Beranda.jsx";
import Ruangan from "./pages/public/Ruangan/Ruangan.jsx";
import DetailRuangan from "./pages/public/Ruangan/DetailRuangan.jsx";
import DetailPesanan from "./pages/public/Ruangan/DetailPesanan.jsx";
import TinjauanPesanan from "./pages/public/Ruangan/TinjauanPesanan.jsx";
import Kontak from "./pages/public/Kontak.jsx";
import Login from "./pages/auth/Login.jsx";
import Register from "./pages/auth/Register.jsx";
import VerifikasiEmail from "./pages/auth/VerifikasiEmail.jsx";
import VerifikasiSukses from "./pages/auth/VerifikasiSukses.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import Dashboard from "./pages/user/Dashboard.jsx";
import TiketSaya from "./pages/user/tiket-saya/TiketSaya.jsx";
import DetailTiket from "./pages/user/tiket-saya/DetailTiket.jsx";
import MeeFood from "./pages/user/meeFood.jsx";
import RiwayatTransaksi from "./pages/user/RiwayatTransaksi.jsx";
import Profil from "./pages/user/Profil.jsx";
import Pengaturan from "./pages/user/Pengaturan.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import KelolaRuangan from "./pages/admin/KelolaRuangan.jsx";
import KelolaBooking from "./pages/admin/KelolaBooking.jsx";
import KelolaMeeFood from "./pages/admin/kelola-meefood/KelolaMeeFood.jsx";
import BuatPesanan from "./pages/admin/kelola-meefood/BuatPesanan.jsx";
import KelolaMenu from "./pages/admin/kelola-meefood/KelolaMenu.jsx";
import KelolaTransaksi from "./pages/admin/KelolaTransaksi.jsx";
import { MeeFoodProvider } from "./context/MeeFoodContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./context/authContext.js";
import AdminPengaturan from "./pages/admin/Pengaturan.jsx";
import MetodePembayaran from "./pages/public/Ruangan/MetodePembayaran.jsx";

const USER_HOME = "/user/dashboard";
const ADMIN_HOME = "/admin/dashboard";

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white text-sm font-medium text-black/60">
      Memuat sesi...
    </div>
  );
}

export function ProtectedRoute({ role: expectedRole, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (user.role === expectedRole) return children;
  if (user.role === "admin") return <Navigate to={ADMIN_HOME} replace />;

  return <Navigate to="/" replace />;
}

// Halaman bersama (booking) yang wajib login untuk role apa pun
// (user/admin). Satu-satunya halaman tanpa login adalah Beranda (/),
// Ruangan (/ruangan), Detail Ruangan (/ruangan/:id), dan Kontak (/kontak)
// — plus halaman alur auth itu sendiri (login/register/lupa kata sandi/
// verifikasi) yang memang harus bisa diakses sebelum login.
export function AuthRequiredRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return children;
  if (user.role === "admin") return <Navigate to={ADMIN_HOME} replace />;

  return <Navigate to="/" replace />;
}

// Pengelolaan posisi scroll per halaman
//
// - Setiap kali pengguna berpindah halaman (push navigation),
//   posisi scroll otomatis dikembalikan ke (0, 0).
// - Ketika kembali ke halaman sebelumnya (pop navigation,
//   browser Back), posisi scroll terakhir disimpan dan dipulihkan.
//
// Posisi disimpan di localStorage dengan kunci pathname halaman.
function useScrollRestorationPerHalaman() {
  const { pathname } = useLocation()

  // Simpan posisi scroll saat komponen unmount (user pergi dari halaman)
  useEffect(() => {
    return () => {
      if (typeof window === "undefined") return
      const position = { x: window.scrollX, y: window.scrollY }
      localStorage.setItem(`scroll-pos-${pathname}`, JSON.stringify(position))
    }
  }, [pathname])

  // Pulihkan posisi scroll saat komponen mount
  useEffect(() => {
    if (typeof window === "undefined") return

    const storedPos = localStorage.getItem(`scroll-pos-${pathname}`)
    if (storedPos) {
      const { x, y } = JSON.parse(storedPos)
      window.scrollTo(x, y)
    } else {
      window.scrollTo(0, 0)
    }
  }, [pathname])
}

// Judul tab browser mengikuti halaman aktif. Urutan penting: pola yang
// lebih spesifik (mis. /ruangan/:id/pesan) harus dicek sebelum pola umumnya.
const JUDUL_RUTE = [
  [/^\/$/, "Beranda"],
  [/^\/ruangan\/[^/]+\/metode-pembayaran$/, "Metode Pembayaran"],
  [/^\/metode-pembayaran$/, "Metode Pembayaran"],
  [/^\/ruangan\/[^/]+\/pesan$/, "Detail Pesanan"],
  [/^\/ruangan\/[^/]+\/tinjauan$/, "Tinjauan Pesanan"],
  [/^\/ruangan\/[^/]+$/, "Detail Ruangan"],
  [/^\/ruangan$/, "Ruangan"],
  [/^\/kontak$/, "Kontak"],
  [/^\/tentang-kami$/, "Tentang Kami"],
  [/^\/login$/, "Login"],
  [/^\/register$/, "Register"],
  [/^\/verifikasi-email$/, "Verifikasi Email"],
  [/^\/verifikasi-sukses$/, "Verifikasi Berhasil"],
  [/^\/forgot-password$/, "Lupa Kata Sandi"],
  [/^\/user(?:\/dashboard)?$/, "Dashboard"],
  [/^\/user\/tiket-saya\/[^/]+$/, "Detail Tiket"],
  [/^\/user\/tiket-saya$/, "Tiket Saya"],
  [/^\/user\/meefood$/, "meeFood"],
  [/^\/user\/riwayat-transaksi$/, "Riwayat Transaksi"],
  [/^\/user\/profil$/, "Profil"],
  [/^\/user\/pengaturan$/, "Pengaturan"],
  [/^\/admin(?:\/dashboard)?$/, "Dashboard"],
  [/^\/admin\/kelola-ruangan$/, "Kelola Ruangan"],
  [/^\/admin\/kelola-booking$/, "Kelola Booking"],
  [/^\/admin\/kelola-mee-food\/buat-pesanan$/, "Buat Pesanan"],
  [/^\/admin\/kelola-mee-food\/kelola-menu$/, "Kelola Menu"],
  [/^\/admin\/kelola-mee-food$/, "Kelola Mee Food"],
  [/^\/admin\/kelola-transaksi$/, "Kelola Transaksi"],
  [/^\/admin\/pengaturan$/, "Pengaturan"],
];

function JudulHalaman() {
  const { pathname } = useLocation();

  // Implementasi scroll restoration per halaman
  useScrollRestorationPerHalaman();

  useEffect(() => {
    const judul =
      JUDUL_RUTE.find(([pola]) => pola.test(pathname))?.[1] ?? "meeThink";
    document.title = judul;
  }, [pathname]);

  return null;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter scrollRestoration="manual">
      <JudulHalaman />
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Beranda />} />
            <Route path="/ruangan" element={<Ruangan />} />
            <Route path="/ruangan/:id" element={<DetailRuangan />} />
            <Route
              path="/ruangan/:id/pesan"
              element={
                <AuthRequiredRoute>
                  <DetailPesanan />
                </AuthRequiredRoute>
              }
            />
            <Route
              path="/ruangan/:id/tinjauan"
              element={
                <AuthRequiredRoute>
                  <TinjauanPesanan />
                </AuthRequiredRoute>
              }
            />
            <Route path="/kontak" element={<Kontak />} />
            <Route
              path="/tentang-kami"
              element={<Navigate to="/#visi-misi" replace />}
            />
          </Route>

          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            }
          />
          <Route path="/verifikasi-email" element={<VerifikasiEmail />} />
          <Route path="/verifikasi-sukses" element={<VerifikasiSukses />} />
          <Route
            path="/forgot-password"
            element={
              <GuestRoute>
                <ForgotPassword />
              </GuestRoute>
            }
          />
          <Route
            path="/metode-pembayaran"
            element={
              <AuthRequiredRoute>
                <MetodePembayaran />
              </AuthRequiredRoute>
            }
          />
          <Route
            path="/ruangan/:id/metode-pembayaran"
            element={
              <AuthRequiredRoute>
                <MetodePembayaran />
              </AuthRequiredRoute>
            }
          />

          <Route
            path="/user"
            element={
              <ProtectedRoute role="user">
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to={USER_HOME} replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="tiket-saya" element={<TiketSaya />} />
            <Route path="tiket-saya/:ticketId" element={<DetailTiket />} />
            <Route path="meefood" element={<MeeFood />} />
            <Route path="riwayat-transaksi" element={<RiwayatTransaksi />} />
            <Route path="profil" element={<Profil />} />
            <Route path="pengaturan" element={<Pengaturan />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <MeeFoodProvider>
                  <AdminLayout />
                </MeeFoodProvider>
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to={ADMIN_HOME} replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="kelola-ruangan" element={<KelolaRuangan />} />
            <Route path="kelola-booking" element={<KelolaBooking />} />
            <Route path="kelola-mee-food" element={<KelolaMeeFood />} />
            <Route
              path="kelola-mee-food/buat-pesanan"
              element={<BuatPesanan />}
            />
            <Route
              path="kelola-mee-food/kelola-menu"
              element={<KelolaMenu />}
            />
            <Route path="kelola-transaksi" element={<KelolaTransaksi />} />
            <Route path="pengaturan" element={<AdminPengaturan />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
