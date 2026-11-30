import { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import Logo from '../Logo';
import { MenuIcon, CloseIcon } from '../icons';

// ============================ Navbar MeeThink ============================
// Komponen bersama (dipakai PublicLayout). Seluruh styling memakai Tailwind CSS.
// Tidak membuat route palsu; hanya link ke route yang ada.
// Kiri: Logo. Tengah: Beranda/Tentang Kami/Ruangan/Kontak (Kontak aktif ungu).
// Kanan: Reservasi (outlined) + Log In (ungu). Mobile: hamburger.

const NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/tentang-kami', label: 'Tentang Kami' },
  { to: '/ruangan', label: 'Ruangan' },
  { to: '/kontak', label: 'Kontak' },
];

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2';

const LINK_BASE =
  `relative rounded-md px-1 py-2 text-sm font-medium text-[#111111] transition-colors duration-200 hover:text-[#5A45E0] ${FOCUS}`;

function linkClass(isActive, extra = '') {
  return `${LINK_BASE} ${isActive ? 'text-[#5A45E0]' : ''} ${extra}`.trim();
}

const RESERVASI_CLASS =
  `inline-flex items-center justify-center rounded-xl border border-[#5A45E0] px-4 py-2 text-sm font-semibold text-[#5A45E0] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#5A45E0] hover:text-white ${FOCUS}`;

const LOGIN_CLASS =
  `inline-flex items-center justify-center rounded-xl bg-[#5A45E0] px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4A38C9] hover:shadow-md ${FOCUS}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);

  // Cegah scroll body saat menu mobile terbuka.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header role="banner" className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-8">
        {/* Bagian kiri: Logo */}
        <Link to="/" className={`shrink-0 rounded-md ${FOCUS}`} aria-label="MeeThink - Beranda">
          <Logo tone="dark" />
        </Link>

        {/* Bagian tengah: Navigasi (desktop) */}
        <nav aria-label="Navigasi utama" className="hidden md:block">
          <ul className="m-0 flex list-none items-center gap-1 p-0 lg:gap-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink to={item.to} end={item.end} className={({ isActive }) => linkClass(isActive)}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bagian kanan: Aksi (desktop) */}
        <div className="hidden items-center gap-3 md:flex">
          <Link to="/ruangan" className={RESERVASI_CLASS}>Reservasi</Link>
          <Link to="/login" className={LOGIN_CLASS}>Log In</Link>
        </div>

        {/* Hamburger (mobile) */}
        <button
          type="button"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-md text-[#111111] transition-colors duration-200 hover:bg-[#F7F7F9] hover:text-[#5A45E0] md:hidden ${FOCUS}`}
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          aria-expanded={open}
          aria-controls="meethink-mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Menu mobile */}
      {open && (
        <div id="meethink-mobile-menu" className="border-t border-[#E5E5E5] bg-white px-4 py-4 md:hidden">
          <nav aria-label="Navigasi utama mobile">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-2.5 text-base font-medium transition-colors duration-200 ${FOCUS} ${
                        isActive ? 'bg-[#5A45E0]/10 text-[#5A45E0]' : 'text-[#111111] hover:bg-[#F7F7F9] hover:text-[#5A45E0]'
                      }`
                    }
                    onClick={closeMenu}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4 flex flex-col gap-2">
            <Link to="/ruangan" className={`${RESERVASI_CLASS} w-full`} onClick={closeMenu}>Reservasi</Link>
            <Link to="/login" className={`${LOGIN_CLASS} w-full`} onClick={closeMenu}>Log In</Link>
          </div>
        </div>
      )}
    </header>
  );
}