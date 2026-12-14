import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Icon } from "@iconify/react";
import logo from "../../assets/img/logo-meethink.png";
import { adminMenuItems } from "./menuItems.js";

// Isi sidebar dipakai bersama oleh sidebar desktop dan drawer mobile
// supaya warna, ikon, dan label menunya sama persis di keduanya.
function SidebarContent({ onNavigate }) {
  return (
    <>
      <NavLink
        to="/admin/dashboard"
        onClick={onNavigate}
        className="flex items-center justify-center px-2"
      >
        <img
          src={logo}
          alt="meeThink"
          className="h-auto w-31 object-contain"
        />
      </NavLink>

      <nav aria-label="Navigasi admin" className="mt-10 flex flex-col">
        {adminMenuItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-2 text-[15px] font-semibold transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-[#8F8FA3] hover:bg-thin-purple hover:text-primary"
              }`
            }
          >
            <Icon icon={item.icon} className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold text-[#8F8FA3] transition-colors hover:bg-thin-purple hover:text-primary"
        >
          <Icon icon="reicon:logout-2-filled" className="h-5 w-5 shrink-0" />
          <span>Beranda</span>
        </NavLink>
      </div>
    </>
  );
}

function Sidebar({ mobileNavOpen = false, onCloseMobileNav }) {
  // Drawer mobile terbuka: kunci scroll body, tutup dengan Escape,
  // dan tutup otomatis bila viewport melebar ke ukuran desktop (lg+).
  useEffect(() => {
    if (!mobileNavOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onCloseMobileNav?.();
    };
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleViewportChange = (event) => {
      if (event.matches) onCloseMobileNav?.();
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleViewportChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleViewportChange);
    };
  }, [mobileNavOpen, onCloseMobileNav]);

  return (
    <>
      {/* Sidebar desktop: hanya tampil di lg ke atas */}
      <aside className="sticky top-4 hidden h-[calc(100vh-2rem)] w-60 shrink-0 flex-col rounded-2xl bg-white px-4 py-6 lg:flex min-[1600px]:w-65">
        <SidebarContent />
      </aside>

      {/* Drawer mobile: panel bergeser masuk dari kiri saat hamburger diklik.
          Isinya sidebar yang sama persis. Selalu ter-render agar animasi
          buka/tutupnya halus; saat tertutup panel digeser keluar viewport
          dan wrapper invisible + pointer-events-none. */}
      <div
        aria-hidden={!mobileNavOpen}
        className={`fixed inset-0 z-50 transition-[visibility] duration-300 lg:hidden ${
          mobileNavOpen ? "visible" : "invisible pointer-events-none"
        }`}
      >
        <div
          onClick={onCloseMobileNav}
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
            mobileNavOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="admin-mobile-nav"
          aria-label="Menu navigasi admin seluler"
          className={`absolute inset-y-0 left-0 flex h-full w-[85%] max-w-xs flex-col bg-white px-4 py-6 shadow-2xl transition-transform duration-300 ease-out ${
            mobileNavOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            aria-label="Tutup menu navigasi"
            onClick={onCloseMobileNav}
            className="absolute right-4 top-4 z-10 inline-flex h-[34px] w-[34px] items-center justify-center rounded-[20px] border border-black/25 bg-white text-black"
          >
            <Icon icon="lucide:x" className="h-5 w-5" />
          </button>
          <SidebarContent onNavigate={onCloseMobileNav} />
        </aside>
      </div>
    </>
  );
}

export default Sidebar;
