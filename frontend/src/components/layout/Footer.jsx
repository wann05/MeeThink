import { Link } from 'react-router-dom';
import Logo from '../Logo';
import { MEETHINK_WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../../config/contact';
import { WhatsAppIcon, MapPinIcon } from '../icons';

// ============================= Footer MeeThink =============================
// Komponen bersama. Seluruh styling memakai Tailwind CSS.
// Background Dark Purple #2A1F75, teks putih + abu-abu muda, 4 kolom,
// border pembatas + copyright. Semua link ke route/section yang ada.
// "Kebijakan Privasi" belum punya halaman -> teks biasa, tidak route palsu.

const FOOTER_LINK =
  'rounded text-sm text-white/75 transition-colors duration-200 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2A1F75]';

const QUICK_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/tentang-kami', label: 'Tentang Kami' },
  { to: '/ruangan', label: 'Ruangan' },
  { to: '/kontak', label: 'Kontak' },
];

const BANTUAN = [
  { to: '/kontak#faq-booking', label: 'Cara Booking' },
  { to: '/kontak#faq-payment', label: 'Panduan Pembayaran' },
  { to: '/kontak#faq', label: 'FAQ' },
];

export default function Footer() {
  return (
    <footer role="contentinfo" className="w-full bg-[#2A1F75] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Kolom 1: Logo + deskripsi + info */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo tone="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Menyediakan ruang nyaman untuk belajar, bekerja, berdiskusi, dan
              berkolaborasi dalam satu tempat.
            </p>
            <ul className="m-0 mt-5 flex list-none flex-col gap-2.5 p-0 text-sm text-white/75">
              <li className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/80" />
                <span className="break-words">
                  <span className="mb-0.5 block font-semibold text-white">Gedung TI</span>
                  Jl. Ketintang Baru No.89-A, Ketintang, Kec. Gayungan, Surabaya,
                  Jawa Timur 60231
                </span>
              </li>
              <li className="flex items-start gap-2">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-white/80" />
                <a href={buildWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className={`${FOOTER_LINK} break-words`}>
                  {MEETHINK_WHATSAPP_DISPLAY}
                </a>
              </li>
            </ul>

            {/* Media sosial — data simulasi project UAS PBP (tidak mengklaim akun aktif/terverifikasi) */}
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://www.instagram.com/meethink.official/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram MeeThink.official"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:border-white hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <path d="M17.5 6.5h.01" />
                </svg>
              </a>
              <a
                href="https://www.tiktok.com/@meethink.official"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok MeeThink.official"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 hover:border-white hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden="true" focusable="false">
                  <path d="M16.6 2h-3.2v13.1a2.9 2.9 0 1 1-2.3-2.8V9a6.1 6.1 0 1 0 5.5 6.1V8.4a8.3 8.3 0 0 0 5 1.6V6.9a4.8 4.8 0 0 1-4.9-4.9h-.1Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Kolom 2: Quick Links */}
          <nav aria-label="Quick Links">
            <h2 className="m-0 mb-4 text-sm font-bold uppercase tracking-wider text-white">Quick Links</h2>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {QUICK_LINKS.map((l) => (
                <li key={l.to}><Link to={l.to} className={FOOTER_LINK}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          {/* Kolom 3: Bantuan */}
          <nav aria-label="Bantuan">
            <h2 className="m-0 mb-4 text-sm font-bold uppercase tracking-wider text-white">Bantuan</h2>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {BANTUAN.map((l) => (
                <li key={l.to}><Link to={l.to} className={FOOTER_LINK}>{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          {/* Kolom 4: Support */}
          <nav aria-label="Support">
            <h2 className="m-0 mb-4 text-sm font-bold uppercase tracking-wider text-white">Support</h2>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              <li><Link to="/kontak" className={FOOTER_LINK}>Hubungi Kami</Link></li>
              <li><span className="text-sm text-white/75">Kebijakan Privasi</span></li>
            </ul>
          </nav>
        </div>

        {/* Border pembatas + copyright */}
        <div className="mt-10 border-t border-white/15 pt-6">
          <p className="m-0 text-center text-sm text-white/60 sm:text-left">© 2026 MeeThink. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
}