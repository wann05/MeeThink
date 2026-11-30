// Konfigurasi kontak resmi MeeThink.
//
// EMAIL:
// Alamat email resmi MeeThink belum tersedia di project ini.
// Isi `MEETHINK_EMAIL` di bawah ini (atau set env `VITE_MEETHINK_EMAIL`)
// dengan alamat email resmi MeeThink. JANGAN menggunakan email fiktif.
// Contoh: const MEETHINK_EMAIL = 'halo@meethink.example';
export const MEETHINK_EMAIL = import.meta.env.VITE_MEETHINK_EMAIL || '';

// WHATSAPP:
// Nomor resmi yang diberikan: +62 813 6331 4897
export const MEETHINK_WHATSAPP_DISPLAY = '+62 813 6331 4897';
export const MEETHINK_WHATSAPP_NUMBER = '6281363314897';
export const MEETHINK_WHATSAPP_URL = `https://wa.me/${MEETHINK_WHATSAPP_NUMBER}`;

// Subject email otomatis.
export const EMAIL_SUBJECT = 'Pertanyaan dan Informasi MeeThink';

// Template body email otomatis (persis seperti kebutuhan).
export const EMAIL_BODY_TEMPLATE = `Halo Tim MeeThink,

Perkenalkan, saya [Nama Anda].

Saya ingin bertanya mengenai layanan MeeThink.

Berikut pertanyaan atau kebutuhan saya:

[Tuliskan pertanyaan Anda di sini]

Mohon informasi lebih lanjut mengenai hal tersebut.

Terima kasih.

Salam, [Nama Anda]`;

// Template pesan WhatsApp otomatis (persis seperti kebutuhan).
export const WHATSAPP_MESSAGE_TEMPLATE = `Halo MeeThink!

Perkenalkan, nama saya [Nama Anda].

Saya ingin mendapatkan informasi lebih lanjut mengenai layanan MeeThink.

Saya tertarik untuk mengetahui:

Informasi ruangan dan fasilitas yang tersedia.
Harga dan biaya reservasi.
Prosedur booking ruangan.

Mohon bantuannya untuk memberikan informasi lebih lanjut.

Terima kasih!`;

// Membangun link mailto dengan URL encoding yang benar (encodeURIComponent).
export function buildMailtoUrl(email = MEETHINK_EMAIL) {
  const subject = encodeURIComponent(EMAIL_SUBJECT);
  const body = encodeURIComponent(EMAIL_BODY_TEMPLATE);
  return `mailto:${email}?subject=${subject}&body=${body}`;
}

// Membangun link WhatsApp resmi dengan parameter text ter-encode dengan benar.
export function buildWhatsAppUrl() {
  const text = encodeURIComponent(WHATSAPP_MESSAGE_TEMPLATE);
  return `${MEETHINK_WHATSAPP_URL}?text=${text}`;
}
