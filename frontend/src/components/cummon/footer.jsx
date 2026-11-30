import { Icon, Logo } from "./Header";

const COLUMNS = [
  {
    title: "Quick Links",
    links: [
      { label: "Beranda", href: "/" },
      { label: "Tentang Kami", href: "/tentang-kami" },
      { label: "Ruangan", href: "/ruangan" },
      { label: "Kontak", href: "/kontak" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "Cara Booking", href: "#" },
      { label: "Panduan Pembayaran", href: "#" },
      { label: "FAQ", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Hubungi Kami", href: "/kontak" },
      { label: "Kebijakan Privasi", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="w-full bg-navy text-white">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/80">
              Menyediakan ruang nyaman untuk belajar, bekerja, berdiskusi, dan
              berkolaborasi dalam satu tempat.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Icon name="pin" className="h-5 w-5" />
                Surabaya, Indonesia
              </li>
              <li className="flex items-center gap-3">
                <Icon name="phone" className="h-5 w-5" />
                +62 813 6331 4897
              </li>
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="text-base font-semibold">{col.title}</h3>
              <ul className="mt-5 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-white/80 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-white/15 pt-6 text-sm text-white/70">
          © 2026 meeThink. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}