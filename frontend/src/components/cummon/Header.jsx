import logo from "../../assets/img/logo-meethink.png";

const navItems = [
  { label: "Beranda", href: "/", active: true },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Ruangan", href: "/ruangan" },
  { label: "Kontak", href: "/kontak" },
];

function Header() {
  return (
    <header className="w-full bg-white">
      <div className="mx-auto flex flex-wrap items-center justify-between gap-y-2 px-5 py-3 md:grid md:h-16 md:max-w-7xl md:grid-cols-[1fr_auto_1fr] md:gap-0 md:py-0">
        <a href="/" className="flex items-center">
          <img
            src={logo}
            alt="meeThink"
            className="h-auto w-26 object-contain"
          />
        </a>

        <nav
          aria-label="Navigasi utama"
          className="order-3 w-full md:order-none md:w-auto md:justify-self-center"
        >
          <ul className="flex items-center justify-center gap-8">
            {navItems.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={`font-medium text-sm no-underline ${
                    item.active
                      ? "text-bright-purple"
                      : "text"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="order-2 ml-auto flex items-center gap-2 md:order-none md:justify-self-end">
          <button
            type="button"
            className="h-[34px] rounded-[20px] border border-black/25 bg-white px-4 text-xs font-semibold text-black"
          >
            Reservasi
          </button>
          <button
            type="button"
            className="h-[34px] rounded-[20px] bg-[var(--bright-purple)] px-4 text-xs font-semibold text-[var(--white)]"
          >
            Log In
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
