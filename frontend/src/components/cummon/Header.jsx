import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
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

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function handleTentangKami(event) {
    event.preventDefault();

    if (location.pathname === "/") {
      document
        .getElementById("visi-misi")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    navigate("/#visi-misi");
  }

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-white transition-all duration-300 ${
        scrolled ? "px-3 pt-3 sm:px-5" : "px-0 pt-0"
      }`}
    >
      <div
        className={`mx-auto flex flex-wrap items-center justify-between gap-y-2 px-5 py-3 transition-all duration-300 md:grid md:h-16 md:max-w-7xl md:grid-cols-[1fr_auto_1fr] md:gap-0 md:py-0 ${
          scrolled
            ? "rounded-2xl border border-black/5 bg-white shadow-lg shadow-black/5"
            : "border border-transparent bg-white"
        }`}
      >
        <Link to="/" className="flex items-center">
          <img
            src={logo}
            alt="meeThink"
            className="h-auto w-26 object-contain"
          />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="order-3 w-full md:order-none md:w-auto md:justify-self-center"
        >
          <ul className="flex items-center justify-center gap-8">
            {navItems.map((item) => (
              <li key={item.label}>
                {item.about ? (
                  <a
                    href="/#visi-misi"
                    onClick={handleTentangKami}
                    className="text-sm font-medium no-underline text"
                  >
                    {item.label}
                  </a>
                ) : (
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    className={({ isActive }) =>
                      `text-sm font-medium no-underline ${
                        isActive ? "text-bright-purple" : "text"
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

        <div className="order-2 ml-auto flex items-center gap-2 md:order-none md:justify-self-end">
          <Link
            to="/ruangan"
            className="inline-flex h-[34px] items-center justify-center rounded-[20px] border border-black/25 bg-white px-4 text-xs font-semibold text-black"
          >
            Reservasi
          </Link>
          <Link
            to={user ? tujuanAkun : "/login"}
            className="inline-flex h-[34px] items-center justify-center rounded-[20px] bg-[var(--bright-purple)] px-4 text-xs font-semibold text-[var(--white)]"
          >
            {user ? "Dashboard" : "Masuk"}
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
