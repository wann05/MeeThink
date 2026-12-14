import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import logo from "../../assets/img/logo-meethink.png";
import { useAuth } from "../../context/authContext.js";

const navItems = [
  { label: "Beranda", to: "/" },
  { label: "Tentang Kami", about: true },
  { label: "Ruangan", to: "/ruangan" },
  { label: "Kontak", to: "/kontak" },
];

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const tujuanAkun =
    user?.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [tentangAktif, setTentangAktif] = useState(false);

  // "Tentang Kami" aktif (ungu) hanya saat section Visi & Misi di Beranda
  // sedang terlihat di viewport; Beranda tidak ikut aktif saat itu.
  const tentangAktifDiBeranda =
    location.pathname === "/" && tentangAktif;

  useEffect(() => {
    if (location.pathname !== "/") return;

    const elemen = document.getElementById("visi-misi");
    if (!elemen) return;

    const observer = new IntersectionObserver(
      ([entry]) => setTentangAktif(entry.isIntersecting),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    observer.observe(elemen);
    return () => observer.disconnect();
  }, [location.pathname]);

  const closeMobileNav = () => setMobileNavOpen(false);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      // Hysteresis: nyala di >32px, mati di <8px, di antaranya tetap
      setScrolled((prev) => (prev ? y > 8 : y > 32));
      ticking = false;
    };

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Drawer mobile terbuka: kunci scroll body, tutup dengan Escape,
  // dan tutup otomatis bila viewport melebar ke ukuran desktop (md+).
  useEffect(() => {
    if (!mobileNavOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };
    const desktopQuery = window.matchMedia("(min-width: 768px)");
    const handleViewportChange = (event) => {
      if (event.matches) setMobileNavOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    desktopQuery.addEventListener("change", handleViewportChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      desktopQuery.removeEventListener("change", handleViewportChange);
    };
  }, [mobileNavOpen]);

  function handleTentangKami(event) {
    event.preventDefault();
    closeMobileNav();
    setTentangAktif(true);

    if (location.pathname === "/") {
      document
        .getElementById("visi-misi")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    navigate("/#visi-misi");
  }

  const mobileNavLinkClass = ({ isActive }) =>
    `flex items-center rounded-xl px-4 py-3 text-base font-medium no-underline transition-colors ${
      isActive
        ? "bg-thin-purple font-semibold text-bright-purple"
        : "text-gray-800 hover:bg-thin-purple"
    }`;

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full bg-white transition-shadow duration-300 ease-out ${
          scrolled ? "shadow-[0_4px_20px_rgba(0,0,0,0.08)]" : "shadow-none"
        }`}
      >
        {/* Tinggi konstan (py-3 / md:h-[72px]) -> tidak ada layout shift saat scroll */}
        <div
          className={`mx-auto flex items-center justify-between gap-2 px-5 py-3 transition-[max-width,padding] duration-300 ease-out md:grid md:h-[72px] md:grid-cols-[1fr_auto_1fr] md:gap-0 md:py-0 ${
            scrolled ? "max-w-full md:px-8" : "max-w-7xl"
          }`}
        >
          <Link to="/" className="flex items-center">
            <img
              src={logo}
              alt="meeThink"
              className="h-auto w-26 object-contain"
            />
          </Link>

          {/* Navigasi utama: hanya tampil di md ke atas; di mobile pindah ke drawer hamburger */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:block md:justify-self-center"
          >
            <ul className="flex items-center justify-center gap-8">
              {navItems.map((item) => (
                <li key={item.label}>
                  {item.about ? (
                    <a
                      href="/#visi-misi"
                      onClick={handleTentangKami}
                      aria-current={tentangAktifDiBeranda || undefined}
                      className={`text-sm font-medium no-underline ${
                        tentangAktifDiBeranda ? "text-bright-purple" : "text"
                      }`}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      className={({ isActive }) =>
                        `text-sm font-medium no-underline ${
                          isActive && !tentangAktifDiBeranda
                            ? "text-bright-purple"
                            : "text"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 md:justify-self-end">
            {/* Reservasi selalu tampil, juga di mobile */}
            <Link
              to="/ruangan"
              className="inline-flex h-[34px] items-center justify-center rounded-[20px] border border-black/25 bg-white px-4 text-xs font-semibold text-black"
            >
              Reservasi
            </Link>
            {/* Dashboard/Masuk disembunyikan di bar mobile; tampil di dalam drawer hamburger */}
            <Link
              to={user ? tujuanAkun : "/login"}
              className="hidden h-[34px] items-center justify-center rounded-[20px] bg-[var(--bright-purple)] px-4 text-xs font-semibold text-[var(--white)] md:inline-flex"
            >
              {user ? "Dashboard" : "Masuk"}
            </Link>
            {/* Tombol hamburger: hanya di mobile */}
            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileNavOpen(true)}
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[20px] border border-black/25 bg-white text-black md:hidden"
            >
              <Icon icon="lucide:menu" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Drawer mobile: panel bergeser masuk dari kanan saat hamburger diklik.
          Selalu ter-render agar animasi buka/tutupnya halus; saat tertutup
          panel digeser keluar viewport dan wrapper invisible + pointer-events-none. */}
      <div
        aria-hidden={!mobileNavOpen}
        className={`fixed inset-0 z-[60] transition-[visibility] duration-300 md:hidden ${
          mobileNavOpen ? "visible" : "invisible pointer-events-none"
        }`}
      >
        <div
          onClick={closeMobileNav}
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
            mobileNavOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          id="mobile-nav"
          aria-label="Menu navigasi seluler"
          className={`absolute inset-y-0 right-0 flex w-[85%] max-w-xs flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            mobileNavOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-5 py-4">
            <Link to="/" onClick={closeMobileNav} className="flex items-center">
              <img
                src={logo}
                alt="meeThink"
                className="h-auto w-26 object-contain"
              />
            </Link>
            <button
              type="button"
              aria-label="Tutup menu navigasi"
              onClick={closeMobileNav}
              className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[20px] border border-black/25 bg-white text-black"
            >
              <Icon icon="lucide:x" className="h-5 w-5" />
            </button>
          </div>

          <nav aria-label="Navigasi seluler" className="px-3">
            <ul className="flex flex-col gap-1">
              {navItems.map((item) => (
                <li key={item.label}>
                  {item.about ? (
                    <a
                      href="/#visi-misi"
                      onClick={handleTentangKami}
                      aria-current={tentangAktifDiBeranda || undefined}
                      className={`flex items-center rounded-xl px-4 py-3 text-base no-underline transition-colors ${
                        tentangAktifDiBeranda
                          ? "bg-thin-purple font-semibold text-bright-purple"
                          : "font-medium text-gray-800 hover:bg-thin-purple"
                      }`}
                    >
                      {item.label}
                    </a>
                  ) : (
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      onClick={closeMobileNav}
                      className={({ isActive }) =>
                        mobileNavLinkClass({
                          isActive:
                            isActive &&
                            !(item.to === "/" && tentangAktifDiBeranda),
                        })
                      }
                    >
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto flex flex-col gap-2 border-t border-black/10 p-4">
            <Link
              to="/ruangan"
              onClick={closeMobileNav}
              className="inline-flex h-11 w-full items-center justify-center rounded-full border border-black/25 bg-white px-4 text-sm font-semibold text-black"
            >
              Reservasi
            </Link>
            <Link
              to={user ? tujuanAkun : "/login"}
              onClick={closeMobileNav}
              className="inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--bright-purple)] px-4 text-sm font-semibold text-[var(--white)]"
            >
              {user ? "Dashboard" : "Masuk"}
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

export default Header;