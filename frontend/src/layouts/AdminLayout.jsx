import { useCallback, useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar.jsx";
import Header from "../components/admin/Header.jsx";
import Content from "../components/admin/Content.jsx";
import { adminMenuItems } from "../components/admin/menuItems.js";

function AdminLayout() {
  const { pathname } = useLocation();
  const currentMenu = adminMenuItems.find((item) =>
    pathname.startsWith(item.to),
  );

  // Drawer navigasi mobile: dibuka dari hamburger di kiri header,
  // panelnya memakai isi sidebar yang sama (muncul sebagai slide dari kiri).
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);

  // h-dvh (bukan h-screen) + overflow-hidden: tinggi layout selalu pas
  // selebar viewport yang terlihat di HP, jadi halaman tidak ikut
  // ter-scroll — yang scroll hanya isi main di dalam Content.
  // Margin layar dan jarak header-konten disamakan: sama-sama 16px (p-4/gap-4).
  return (
    <div className="flex h-screen supports-[height:100dvh]:h-dvh w-full items-start gap-4 overflow-hidden bg-[#F4F5F7] p-4 font-sans text-left text-[#1F1F2E]">
      <Sidebar
        mobileNavOpen={mobileNavOpen}
        onCloseMobileNav={closeMobileNav}
      />
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden">
        <Header
          title={currentMenu?.label ?? "Dashboard"}
          mobileNavOpen={mobileNavOpen}
          onMenuClick={() => setMobileNavOpen(true)}
        />
        <Content />
      </div>
    </div>
  );
}

export default AdminLayout;
