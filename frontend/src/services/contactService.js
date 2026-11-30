// Layanan pengiriman form kontak.
//
// Backend MeeThink saat ini BELUM menyediakan endpoint penerima pesan kontak
// (backend/server.js hanya menyalakan server, tidak ada route POST kontak,
// tidak ada database/email). Karena itu:
//   - Tidak ada submit palsu dan tidak ada klaim "pesan sudah terkirim".
//   - Struktur integrasi disiapkan: set env VITE_CONTACT_API_URL ke endpoint
//     backend/API Anda; lalu form akan POST JSON ke endpoint tersebut.
//
// Kontrak request (POST application/json):
//   { namaLengkap, email, nomorTelepon, subjek, pesan, setujuKebijakanPrivasi }
// Respons sukses yang diharapkan: HTTP 2xx.
// Respons error: HTTP non-2xx atau network error -> notifikasi error.

export const CONTACT_API_URL = import.meta.env.VITE_CONTACT_API_URL || '';

export async function submitContactForm(payload) {
  // Tidak ada backend/API yang terkonfigurasi -> JANGAN klaim berhasil.
  if (!CONTACT_API_URL) {
    return {
      ok: false,
      reason: 'no-backend',
      message:
        'Formulir belum terhubung ke backend, jadi pesan Anda BELUM dikirim. ' +
        'Hubungi kami langsung melalui WhatsApp atau email resmi, atau hubungi admin untuk mengaktifkan endpoint.',
    };
  }

  const response = await fetch(CONTACT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const data = await response.json();
      detail = data?.message || '';
    } catch {
      // abaikan body non-JSON
    }
    return {
      ok: false,
      reason: 'server-error',
      message: detail || `Gagal mengirim pesan (HTTP ${response.status}). Silakan coba lagi.`,
    };
  }

  return { ok: true, message: 'Pesan Anda berhasil dikirim. Kami akan segera menghubungi Anda.' };
}
