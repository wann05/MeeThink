import { useState } from "react";

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Tentang Kami", href: "/tentang-kami" }, // TODO: sesuaikan dengan route di App.jsx
  { label: "Ruangan", href: "/ruangan" },
  { label: "Kontak", href: "/kontak" },
];

export function Icon({ name, className = "" }) {
  const paths = ICON_PATHS[name] || [];
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

const ICON_PATHS = {
  check: ["M5 13l4 4L19 7"],
  calendar: [
    "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
    "M16 2v4M8 2v4M3 10h18",
  ],
  comfort: [
    "M3 11V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5",
    "M3 11h18v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6z",
    "M5 19v2M19 19v2",
  ],
  price: ["M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"],
  clock: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M12 7v5l3 2"],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    "M22 21v-2a4 4 0 0 0-3-3.9",
    "M16 3.1a4 4 0 0 1 0 7.8",
  ],
  arrow: ["M5 12h14", "M13 6l6 6-6 6"],
  image: [
    "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
    "M3 16l5-5 4 4 3-3 6 6",
  ],
  pin: [
    "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z",
    "M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  ],
  phone: [
    "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z",
  ],
  menu: ["M4 6h16", "M4 12h16", "M4 18h16"],
  close: ["M6 6l12 12", "M18 6L6 18"],
};

export function Logo({ light = false }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        viewBox="0 0 28 32"
        className={`h-8 w-7 ${light ? "text-white" : "text-navy"}`}
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 30V14a10 10 0 0 1 20 0v16"
          stroke="currentColor"
          strokeWidth="5"
        />
        <circle
          cx="14"
          cy="22"
          r="3.2"
          className={light ? "fill-white" : "fill-primary"}
        />
      </svg>
      <span
        className={`text-2xl font-bold tracking-tight ${
          light ? "text-white" : "text-navy"
        }`}
      >
        Mee<span className={light ? "text-white" : "text-primary"}>Think</span>
      </span>
    </span>
  );
}

export default function Header({ active = "Tentang Kami" }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a href="/" aria-label="MeeThink beranda">
          <Logo />
        </a>

        <nav className="hidden md:block" aria-label="Menu utama">
          <ul className="flex items-center gap-10">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  className={`text-base font-medium transition-colors hover:text-primary ${
                    item.label === active ? "text-primary" : "text-slate-900"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <a
            href="/ruangan"
            className="rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:border-primary hover:text-primary"
          >
            Reservasi
          </a>
          <a
            href="/login"
            className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
          >
            Log In
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-lg p-2 text-navy md:hidden"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          <Icon name={open ? "close" : "menu"} className="h-6 w-6" />
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-6 pt-2 md:hidden">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`block py-3 text-base font-medium ${
                    item.label === active ? "text-primary" : "text-slate-900"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-col gap-3">
            <a
              href="/ruangan"
              className="rounded-full border border-slate-300 px-5 py-2.5 text-center text-sm font-semibold text-slate-900"
            >
              Reservasi
            </a>
            <a
              href="/login"
              className="rounded-full bg-primary px-5 py-2.5 text-center text-sm font-semibold text-white"
            >
              Log In
            </a>
          </div>
        </div>
      )}
    </header>
  );
}