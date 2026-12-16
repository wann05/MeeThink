import logo from "../../assets/img/logo-meethink-white.png";
import { Icon } from "@iconify/react";
import { Link } from "react-router-dom";

const SUPPORT_EMAIL = "supportmeethink@gmail.com";

const quickLinks = [
  { label: "Beranda", href: "/" },
  { label: "Tentang Kami", href: "/#visi-misi" },
  { label: "Ruangan", href: "/ruangan" },
  { label: "Kontak", href: "/kontak" },
];

const helpLinks = [
  { label: "Cara Booking", href: "/cara-booking" },
  { label: "Panduan Pembayaran", href: "/panduan-pembayaran" },
  { label: "FAQ", href: "/faq" },
];

const supportLinks = [
  { label: "Hubungi Kami", href: "/kontak" },
  { label: "Kebijakan Privasi", href: "/kebijakan-privasi" },
];

function Footer() {
  return (
    <footer className="w-full bg-[var(--dark-purple)] text-[var(--white)]">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12">
          <div>
            <img
              src={logo}
              alt="meeThink"
              className="h-auto w-40 brightness-0 invert mb-3"
            />
            <p className="max-w-xs text-xs leading-relaxed text-[var(--white)]/70 text-left">
              Menyediakan ruang nyaman untuk belajar, bekerja, berdiskusi, dan
              berkolaborasi dalam satu tempat.
            </p>
            <div className="mt-5 space-y-3 leading-relaxed text-xs text-white">
              <p className="flex items-center gap-2 ">
                <Icon icon="boxicons:location-filled" height="1.7em" />
                Surabaya, Indonesia
              </p>
              <p className="flex items-center gap-2">
                <Icon icon="basil:phone-solid" height="1.7em"></Icon>
                +62 813 6331 4897
              </p>
              <p className="flex items-center gap-2">
                <Icon icon="fluent:mail-16-filled" height="1.7em"></Icon>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="hover:underline"
                >
                  {SUPPORT_EMAIL}
                </a>
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-left">Quick Links</h3>
            <ul className="mt-4 space-y-3 text-xs text-[var(--white)]/70 text-left">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-left">Bantuan</h3>
            <ul className="mt-4 space-y-3 text-xs text-[var(--white)]/70 text-left">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-left">Support</h3>
            <ul className="mt-4 space-y-3 text-xs text-[var(--white)]/70 text-left">
              {supportLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/20 pt-6 text-left text-xs text-[var(--white)]/60">
          © 2026 meeThink. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;
