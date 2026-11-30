import { MEETHINK_EMAIL, MEETHINK_WHATSAPP_DISPLAY, buildWhatsAppUrl } from '../../config/contact';
import { MapPinIcon, PhoneIcon, MailIcon, ClockIcon, WhatsAppIcon } from '../icons';

// Informasi kontak MeeThink dalam bentuk card dengan icon.
// Tidak mengarang alamat email/jam operasional bila belum tersedia di project.
// MIGRASI: styling .contact-info* lama (kontak.css) -> utility classes Tailwind.
// Fungsi/link dipertahankan.

const whatsappUrl = buildWhatsAppUrl();
const WHATSAPP_NUMBER = '+62 813 6331 4897';

const ICON =
  'inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#5141c9]/10 text-[#5141c9] [&_svg]:h-[22px] [&_svg]:w-[22px]';

export default function ContactInformation() {
  const items = [
    {
      key: 'alamat',
      icon: MapPinIcon,
      title: 'Alamat',
      body: <span>Surabaya, Indonesia</span>,
    },
    {
      key: 'telepon',
      icon: PhoneIcon,
      title: 'Telepon / WhatsApp',
      body: (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-medium text-[#5141c9] hover:underline"
        >
          <WhatsAppIcon className="h-[18px] w-[18px] text-[#25d366]" />
          {MEETHINK_WHATSAPP_DISPLAY || WHATSAPP_NUMBER}
        </a>
      ),
    },
    {
      key: 'email',
      icon: MailIcon,
      title: 'Email',
      body: MEETHINK_EMAIL ? (
        <a href={`mailto:${MEETHINK_EMAIL}`} className="font-medium text-[#5141c9] hover:underline">
          {MEETHINK_EMAIL}
        </a>
      ) : (
        <span className="italic text-[#777777]">Alamat email resmi MeeThink belum dikonfigurasi.</span>
      ),
    },
    {
      key: 'jam',
      icon: ClockIcon,
      title: 'Jam Operasional',
      body: <span className="italic text-[#777777]">Informasi jam operasional belum tersedia.</span>,
    },
  ];

  return (
    <aside
      className="rounded-xl border border-[#e5e5e5] bg-[#f8f8fc] p-5 sm:p-7"
      aria-label="Informasi Kontak"
    >
      <h2 className="mb-[18px] text-xl font-bold text-[#222222] sm:text-2xl">Informasi Kontak</h2>
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {items.map(({ key, icon: Icon, title, body }) => (
          <li
            key={key}
            className="flex items-start gap-3.5 rounded-[10px] border border-[#e5e5e5] bg-white p-3.5 transition-all duration-200 hover:border-[#d7d7e0] hover:shadow-[0_6px_16px_-10px_rgba(48,32,120,0.18)]"
          >
            <span className={ICON} aria-hidden="true">
              <Icon />
            </span>
            <div className="min-w-0">
              <h3 className="mb-1 text-[15px] font-semibold text-[#222222]">{title}</h3>
              <div className="break-words text-sm leading-relaxed text-[#777777]">{body}</div>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
