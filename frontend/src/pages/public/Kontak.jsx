import { useId, useState } from 'react';
import { Icon } from '@iconify/react';

const MEETHINK_EMAIL = 'info@meethink.com';
const MEETHINK_WHATSAPP_DISPLAY = '+62 813 6331 4897';
const MEETHINK_WHATSAPP_NUMBER = '6281363314897';

const CheckCircleIcon = (props) => <Icon icon="boxicons:bxs-check-circle" {...props} />;
const ClockIcon = (props) => <Icon icon="boxicons:bxs-time" {...props} />;
const MailIcon = (props) => <Icon icon="boxicons:bxs-envelope" {...props} />;
const MapPinIcon = (props) => <Icon icon="boxicons:location-filled" {...props} />;
const PhoneIcon = (props) => <Icon icon="basil:phone-solid" {...props} />;
const SpinnerIcon = (props) => <Icon icon="boxicons:bxs-loader-circle" {...props} />;

// ============================================================================
// HALAMAN KONTAK MEETHINK
// ----------------------------------------------------------------------------
// Hanya konten utama halaman Kontak. TIDAK membuat Header/Navbar maupun
// Footer (ditangani PublicLayout). Tidak mengubah halaman lain.
//
// Struktur:
//   A. Breadcrumb            -> Beranda / Kontak
//   B. Judul + subheading    -> Hubungi Kami
//   C. Informasi kontak      -> kolom kiri (card/list, 2 kolom di desktop)
//   D. Formulir "Kirim Pesan"-> kolom kanan (card)
//   3. Bagian tambahan       -> "Lokasi Kami" + Google Maps Embed
//
// Teknologi: React + Tailwind CSS (utility classes), icon via @iconify/react.
// Warna utama #5A45E0; background #FFFFFF;
// teks #111111 / #888888; border #E5E5E5; radius lembut; shadow sangat halus.
//
// Form: validasi field wajib + format email; feedback sukses. Backend belum
// tersedia -> simulasi pengiriman menggunakan state frontend (tidak ada submit
// palsu ke server). Semua input/label/tombol berfungsi.
// ============================================================================

// ---- Warna ----
// Primary (tombol + elemen interaktif + aksen): #5A45E0 ; hover: #4A38C9.
// (Nama class Tailwind ditulis literal agar ter-scan; tidak di-interpolasi.)

// ---- Fokus aksesibel: ring ungu #5A45E0 ----
const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5A45E0] focus-visible:ring-offset-2';

// ---- Card ----
const CARD =
  'rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(17,17,17,0.04),0_8px_24px_-16px_rgba(90,69,224,0.18)]';

// ---- Input/textarea ----
// Border tipis abu-abu, radius ~8px, fokus ungu #5A45E0.
const INPUT_BASE =
  'w-full rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-3 text-sm text-[#111111] ' +
  'placeholder:text-[#888888]/70 transition-colors duration-200 ' +
  'hover:border-[#CFCFD6] ' +
  'focus:border-[#5A45E0] focus:outline-none focus:ring-2 focus:ring-[#5A45E0]/20 ' +
  'aria-invalid:border-[#DC2626] aria-invalid:focus:border-[#DC2626] aria-invalid:focus:ring-[#DC2626]/15';
const LABEL = 'text-sm font-medium text-[#111111]';
const ERROR_TEXT = 'm-0 text-[13px] leading-snug text-[#DC2626]';

// ---- Data kontak (mengikuti instruksi; tidak mengubah konfigurasi project) ----
const CONTACT_ADDRESS = 'Surabaya, Indonesia';
const CONTACT_PHONE_DISPLAY = MEETHINK_WHATSAPP_DISPLAY || '+62 813 6331 4897';
const CONTACT_PHONE_TEL = `tel:+${(MEETHINK_WHATSAPP_NUMBER || '6281363314897').replace(/\D/g, '')}`;
// Email: pakai env/config bila ada; sesuai instruksi default info@meethink.com.
const CONTACT_EMAIL = MEETHINK_EMAIL || 'info@meethink.com';
const CONTACT_HOURS = 'Senin – Jumat, 08.00 – 17.00 WIB';

// ---- Subheading (persis) ----
const SUBHEADING =
  'Kami siap membantu Anda. Silakan hubungi kami jika memiliki pertanyaan, ' +
  'membutuhkan informasi, atau ingin bekerja sama dengan MeeThink.';

// ---- Google Maps Embed (lokasi Surabaya, Indonesia; tanpa API key) ----
const MAP_QUERY = 'Surabaya, Indonesia';
const MAP_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(
  MAP_QUERY,
)}&z=12&output=embed`;

// ---- Informasi kontak kolom kiri ----
const CONTACT_INFO = [
  {
    key: 'alamat',
    icon: MapPinIcon,
    title: 'Alamat',
    value: CONTACT_ADDRESS,
    href: null,
  },
  {
    key: 'telepon',
    icon: PhoneIcon,
    title: 'Nomor Telepon',
    value: CONTACT_PHONE_DISPLAY,
    href: CONTACT_PHONE_TEL,
  },
  {
    key: 'email',
    icon: MailIcon,
    title: 'Email',
    value: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    key: 'jam',
    icon: ClockIcon,
    title: 'Jam Operasional',
    value: CONTACT_HOURS,
    href: null,
  },
];

// ---- Validasi form ----
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_INITIAL = { namaLengkap: '', email: '', subjek: '', pesan: '' };

function validate(values) {
  const errors = {};
  if (!values.namaLengkap.trim()) errors.namaLengkap = 'Nama lengkap wajib diisi.';
  if (!values.email.trim()) {
    errors.email = 'Email wajib diisi.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Format email tidak valid.';
  }
  if (!values.subjek.trim()) errors.subjek = 'Subjek wajib diisi.';
  if (!values.pesan.trim()) errors.pesan = 'Pesan wajib diisi.';
  return errors;
}

// Simulasi pengiriman (frontend state) karena backend belum tersedia.
function simulateSend() {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 700);
  });
}

// ------------------------------- Komponen utama ----------------------------
export default function Kontak() {
  return (
    <div className="w-full max-w-full overflow-x-hidden bg-white text-left font-poppins tracking-normal text-[#111111]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
        {/* ============================ A. Breadcrumb ============================ */}
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-sm text-[#888888]">
            <li>
              <a
                href="/"
                className={`rounded font-medium text-[#111111] transition-colors duration-200 hover:text-[#5A45E0] ${FOCUS_RING}`}
              >
                Beranda
              </a>
            </li>
            <li aria-hidden="true" className="text-[#C4C4C4]">
              /
            </li>
            <li aria-current="page" className="font-medium text-[#888888]">
              Kontak
            </li>
          </ol>
        </nav>

        {/* ======================== B. Judul + subheading ======================== */}
        <header className="max-w-3xl">
          <h1 className="m-0 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl lg:text-5xl">
            Hubungi Kami
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#888888] sm:text-lg">
            {SUBHEADING}
          </p>
        </header>

        {/* ============== C + D. Informasi kontak (kiri) + Form (kanan) ============== */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:gap-10">
          {/* ------------------------- C. Informasi kontak ------------------------- */}
          <section aria-labelledby="contact-info-heading" className={`${CARD} p-6 sm:p-8`}>
            <h2 id="contact-info-heading" className="m-0 text-xl font-bold text-[#111111] sm:text-2xl">
              Informasi Kontak
            </h2>

            <ul className="m-0 mt-6 flex list-none flex-col gap-4 p-0">
              {CONTACT_INFO.map(({ key, icon: Icon, title, value, href }) => (
                <li key={key} className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#5A45E0]/10 text-[#5A45E0]"
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-sm font-semibold text-[#111111]">{title}</p>
                    {href ? (
                      <a
                        href={href}
                        className={`mt-0.5 inline-block break-words text-sm leading-relaxed text-[#5A45E0] transition-colors duration-200 hover:underline ${FOCUS_RING} rounded`}
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="m-0 mt-0.5 break-words text-sm leading-relaxed text-[#888888]">
                        {value}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* ------------------------- D. Formulir Kontak ------------------------- */}
          <section aria-labelledby="contact-form-heading" className={`${CARD} p-6 sm:p-8`}>
            <ContactForm />
          </section>
        </div>

        {/* =========================== 3. Lokasi Kami =========================== */}
        <section aria-labelledby="lokasi-heading" className="mt-12 sm:mt-16">
          <div className="mb-5">
            <h2 id="lokasi-heading" className="m-0 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Lokasi Kami
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#888888] sm:text-base">
              {CONTACT_ADDRESS}
            </p>
          </div>

          <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#F7F7F9] shadow-[0_1px_2px_rgba(17,17,17,0.04),0_8px_24px_-16px_rgba(90,69,224,0.18)] sm:aspect-[16/7]">
            <iframe
              className="block h-full w-full border-0"
              title="Peta lokasi MeeThink, Surabaya, Indonesia"
              src={MAP_EMBED_URL}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </section>
      </div>
    </div>
  );
}

// ----------------------------- Formulir Kontak -----------------------------
// Kartu formulir "Kirim Pesan": Nama Lengkap, Email, Subjek, Pesan.
// Validasi field wajib + format email; feedback sukses; simulasi kirim.
function ContactForm() {
  const formId = useId();
  const [values, setValues] = useState(FORM_INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success', message }

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      const firstField = Object.keys(validationErrors)[0];
      document.getElementById(`${formId}-${firstField}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      // Backend belum tersedia -> simulasi pengiriman dengan state frontend.
      await simulateSend();
      setNotice({
        type: 'success',
        message:
          'Pesan Anda berhasil dikirim! Kami akan segera menghubungi Anda.',
      });
      setValues(FORM_INITIAL); // reset hanya saat "berhasil"
    } catch {
      setNotice({
        type: 'error',
        message: 'Terjadi kendala saat mengirim pesan. Silakan coba lagi.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const fieldId = (name) => `${formId}-${name}`;
  const errorId = (name) => `${fieldId(name)}-error`;
  const invalidProps = (name) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? errorId(name) : undefined,
  });

  return (
    <>
      <h2 id="contact-form-heading" className="m-0 text-xl font-bold text-[#111111] sm:text-2xl">
        Kirim Pesan
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#888888]">
        Isi formulir di bawah ini dan kami akan segera menghubungi Anda.
      </p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
        {/* Notifikasi sukses / error */}
        {notice && (
          <div
            role={notice.type === 'error' ? 'alert' : 'status'}
            aria-live="polite"
            className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm leading-relaxed ${
              notice.type === 'success'
                ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircleIcon className="mt-px h-5 w-5 shrink-0" />
            ) : null}
            <span>{notice.message}</span>
          </div>
        )}

        {/* Nama Lengkap */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldId('namaLengkap')}>
            Nama Lengkap <span className="text-[#5A45E0]" aria-hidden="true">*</span>
          </label>
          <input
            id={fieldId('namaLengkap')}
            name="namaLengkap"
            type="text"
            className={`${INPUT_BASE} ${errors.namaLengkap ? 'border-[#DC2626]' : ''}`}
            placeholder="Masukkan nama lengkap Anda"
            autoComplete="name"
            required
            aria-required="true"
            value={values.namaLengkap}
            onChange={(e) => update('namaLengkap', e.target.value)}
            {...invalidProps('namaLengkap')}
          />
          {errors.namaLengkap && (
            <p className={ERROR_TEXT} id={errorId('namaLengkap')}>{errors.namaLengkap}</p>
          )}
        </div>

        {/* Email */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldId('email')}>
            Email <span className="text-[#5A45E0]" aria-hidden="true">*</span>
          </label>
          <input
            id={fieldId('email')}
            name="email"
            type="email"
            className={`${INPUT_BASE} ${errors.email ? 'border-[#DC2626]' : ''}`}
            placeholder="nama@email.com"
            autoComplete="email"
            inputMode="email"
            required
            aria-required="true"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
            {...invalidProps('email')}
          />
          {errors.email && (
            <p className={ERROR_TEXT} id={errorId('email')}>{errors.email}</p>
          )}
        </div>

        {/* Subjek */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldId('subjek')}>
            Subjek <span className="text-[#5A45E0]" aria-hidden="true">*</span>
          </label>
          <input
            id={fieldId('subjek')}
            name="subjek"
            type="text"
            className={`${INPUT_BASE} ${errors.subjek ? 'border-[#DC2626]' : ''}`}
            placeholder="Mis. Pertanyaan reservasi ruangan"
            required
            aria-required="true"
            value={values.subjek}
            onChange={(e) => update('subjek', e.target.value)}
            {...invalidProps('subjek')}
          />
          {errors.subjek && (
            <p className={ERROR_TEXT} id={errorId('subjek')}>{errors.subjek}</p>
          )}
        </div>

        {/* Pesan */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldId('pesan')}>
            Pesan <span className="text-[#5A45E0]" aria-hidden="true">*</span>
          </label>
          <textarea
            id={fieldId('pesan')}
            name="pesan"
            rows={5}
            className={`${INPUT_BASE} min-h-[120px] resize-y leading-normal ${errors.pesan ? 'border-[#DC2626]' : ''}`}
            placeholder="Tuliskan pertanyaan atau kebutuhan Anda di sini..."
            required
            aria-required="true"
            value={values.pesan}
            onChange={(e) => update('pesan', e.target.value)}
            {...invalidProps('pesan')}
          />
          {errors.pesan && (
            <p className={ERROR_TEXT} id={errorId('pesan')}>{errors.pesan}</p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting}
          className={`mt-1 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#5A45E0] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#4A38C9] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-[#5A45E0] disabled:hover:shadow-none ${FOCUS_RING}`}
        >
          {submitting ? (
            <>
              <SpinnerIcon className="h-[18px] w-[18px] animate-spin" />
              Mengirim...
            </>
          ) : (
            'Kirim Pesan'
          )}
        </button>
      </form>
    </>
  );
}