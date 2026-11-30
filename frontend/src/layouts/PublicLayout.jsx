import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

// Layout publik MeeThink: navbar konsisten + footer konsisten di semua halaman
// publik. Komponen bersama; halaman tidak perlu menduplikasi navbar/footer.
// Seluruh styling memakai Tailwind CSS. (kontak.css TIDAK diimpor lagi.)
export default function PublicLayout() {
  return (
    <div className="meethink-public scheme-light flex min-h-svh w-full max-w-full flex-col overflow-x-hidden bg-white text-left font-poppins tracking-normal text-[#111111]">
      <Navbar />
      <main className="w-full flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}