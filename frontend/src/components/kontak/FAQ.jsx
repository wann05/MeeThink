import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDownIcon } from '../icons';

// FAQ accordion. Jawaban umum, tidak mengarang kebijakan khusus MeeThink.
// MIGRASI: styling .contact-faq* / .faq-item* lama (kontak.css) -> Tailwind.
// Fungsi accordion + aksesibilitas dipertahankan.
const FAQS = [
  {
    q: 'Bagaimana cara melakukan reservasi ruangan di MeeThink?',
    a:
      'Pilih ruangan dan jadwal yang tersedia di halaman Ruangan, lalu ikuti petunjuk reservasi. ' +
      'Jika menemui kendala, hubungi tim MeeThink melalui formulir kontak atau WhatsApp.',
  },
  {
    q: 'Bagaimana cara mendapatkan informasi mengenai fasilitas ruangan?',
    a:
      'Detail fasilitas tiap ruangan tersedia di halaman Ruangan. Untuk informasi lebih lanjut, ' +
      'kirim pertanyaan melalui formulir kontak atau hubungi tim MeeThink.',
  },
  {
    q: 'Apakah saya bisa menghubungi MeeThink melalui WhatsApp?',
    a:
      'Ya. Anda dapat menghubungi tim MeeThink melalui WhatsApp di nomor +62 813 6331 4897 ' +
      'atau menekan tombol Chat WhatsApp pada kartu informasi kontak.',
  },
  {
    q: 'Bagaimana jika saya mengalami kendala saat melakukan booking?',
    a:
      'Sampaikan kendala Anda melalui formulir kontak di halaman ini atau hubungi tim MeeThink ' +
      'melalui WhatsApp. Sertakan detail jadwal dan ruangan agar kami dapat membantu lebih cepat.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null); // accordion: satu terbuka; null = semua tertutup

  return (
    <section className="bg-white" id="faq" aria-labelledby="faq-heading">
      <div className="mx-auto max-w-[900px] px-4 py-8 sm:px-6 sm:py-[64px] lg:px-8">
        <h2 id="faq-heading" className="mb-6 text-center text-[clamp(22px,2.4vw,30px)] font-bold text-[#222222]">
          Pertanyaan yang Sering Diajukan
        </h2>

        <div className="flex flex-col gap-3">
          {FAQS.map((item, index) => {
            const open = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;
            return (
              <div
                key={item.q}
                className={`overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
                  open ? 'border-[#5141c9] shadow-[0_6px_18px_-12px_rgba(81,65,201,0.3)]' : 'border-[#e5e5e5] hover:border-[#d7d7e0]'
                }`}
              >
                <h3 className="m-0">
                  <button
                    type="button"
                    id={buttonId}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 border-none bg-transparent px-5 py-[18px] text-left font-[inherit] text-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5141c9] focus-visible:ring-offset-2"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : index)}
                  >
                    <span className="text-[15px] font-semibold text-[#222222]">{item.q}</span>
                    <ChevronDownIcon
                      className={`h-5 w-5 shrink-0 text-[#5141c9] transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                </h3>
                {/* Accordion animasi halus (grid rows) */}
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows] duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className="overflow-hidden">
                    <p className="m-0 px-5 pb-[18px] text-sm leading-relaxed text-[#777777]">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-[22px] text-center text-sm text-[#777777]">
          Masih ada pertanyaan?{' '}
          <Link to="/kontak" className="font-semibold text-[#5141c9] hover:underline">
            Hubungi kami
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
