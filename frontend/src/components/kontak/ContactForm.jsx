import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { SpinnerIcon, CheckCircleIcon, AlertCircleIcon } from '../icons';
import { submitContactForm } from '../../services/contactService';

// Formulir kontak. Validasi field wajib, loading state, notifikasi sukses/error.
// Tidak membuat submit palsu; memakai services/contactService.
// MIGRASI: seluruh styling .contact-form/.contact-field/.contact-checkbox lama
// (dari kontak.css) dipindahkan ke utility classes Tailwind CSS. Tidak ada CSS biasa.
// FUNGSI (state, validasi, submit, notifikasi) dipertahankan persis.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;

const INITIAL = {
  namaLengkap: '',
  email: '',
  nomorTelepon: '',
  subjek: '',
  pesan: '',
  setujuKebijakanPrivasi: false,
};

function validate(values) {
  const errors = {};
  if (!values.namaLengkap.trim()) errors.namaLengkap = 'Nama lengkap wajib diisi.';
  if (!values.email.trim()) {
    errors.email = 'Email wajib diisi.';
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Format email tidak valid.';
  }
  if (!values.nomorTelepon.trim()) {
    errors.nomorTelepon = 'Nomor telepon wajib diisi.';
  } else if (!PHONE_RE.test(values.nomorTelepon.trim())) {
    errors.nomorTelepon = 'Nomor telepon tidak valid.';
  }
  if (!values.subjek.trim()) errors.subjek = 'Subjek wajib diisi.';
  if (!values.pesan.trim()) {
    errors.pesan = 'Pesan wajib diisi.';
  } else if (values.pesan.trim().length < 10) {
    errors.pesan = 'Pesan minimal 10 karakter.';
  }
  if (!values.setujuKebijakanPrivasi) {
    errors.setujuKebijakanPrivasi = 'Anda harus menyetujui kebijakan privasi.';
  }
  return errors;
}

const INPUT =
  'w-full rounded-[9px] border bg-white px-[14px] py-3 text-[15px] text-[#222222] transition-all duration-200 placeholder:text-[#9aa0ab] hover:border-[#cfcfd6] focus:border-[#5141c9] focus:outline-none focus:ring-[3px] focus:ring-[#5141c9]/15 aria-invalid:border-[#dc2626] aria-invalid:focus:ring-[#dc2626]/15';
const LABEL = 'text-sm font-medium text-[#222222]';

export default function ContactForm() {
  const formId = useId();
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState(null); // { type: 'success'|'error', message }

  function update(field, value) {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => (e[field] ? { ...e, [field]: undefined } : e));
  }

  function fieldProps(name) {
    const id = `${formId}-${name}`;
    const errorId = `${id}-error`;
    return {
      id,
      name,
      'aria-invalid': errors[name] ? true : undefined,
      'aria-describedby': errors[name] ? errorId : undefined,
      'aria-required': true,
      required: true,
      errorId,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    const validationErrors = validate(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      // Fokus ke field pertama yang error untuk aksesibilitas.
      const firstField = Object.keys(validationErrors)[0];
      document.getElementById(`${formId}-${firstField}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContactForm({ ...values });
      if (result.ok) {
        setNotice({ type: 'success', message: result.message });
        setValues(INITIAL); // reset hanya saat benar-benar berhasil dikirim
      } else {
        setNotice({ type: 'error', message: result.message });
      }
    } catch {
      setNotice({
        type: 'error',
        message:
          'Terjadi kendala jaringan saat mengirim pesan. Pesan Anda BELUM dikirim. Silakan coba lagi atau hubungi kami melalui WhatsApp.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      className="rounded-xl border border-[#e5e5e5] bg-white p-5 shadow-[0_4px_20px_-12px_rgba(48,32,120,0.12)] sm:p-8"
      onSubmit={handleSubmit}
      noValidate
    >
      <div>
        <h2 className="m-0 text-xl font-bold text-[#222222] sm:text-2xl">
          Kirim Pesan kepada Kami
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#777777]">
          Silakan isi formulir di bawah ini. Kami akan menghubungi Anda sesegera
          mungkin.
        </p>
      </div>

      {notice && (
        <div
          className={`mt-[18px] flex items-start gap-2.5 rounded-[9px] border px-3.5 py-3 text-sm leading-relaxed ${
            notice.type === 'success'
              ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#065f46]'
              : 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]'
          }`}
          role={notice.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          {notice.type === 'success' ? (
            <CheckCircleIcon className="mt-px h-5 w-5 shrink-0" />
          ) : (
            <AlertCircleIcon className="mt-px h-5 w-5 shrink-0" />
          )}
          <span>{notice.message}</span>
        </div>
      )}

      <div className="mt-[22px] grid grid-cols-1 gap-x-[18px] gap-y-4 sm:grid-cols-2">
        {/* Nama Lengkap */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldProps('namaLengkap').id}>
            Nama Lengkap <span className="text-[#5141c9]" aria-hidden="true">*</span>
          </label>
          <input
            {...omit(fieldProps('namaLengkap'))}
            type="text"
            className={`${INPUT} ${errors.namaLengkap ? 'border-[#dc2626]' : 'border-[#e5e5e5]'}`}
            placeholder="Masukkan nama lengkap Anda"
            autoComplete="name"
            value={values.namaLengkap}
            onChange={(e) => update('namaLengkap', e.target.value)}
          />
          {errors.namaLengkap && (
            <p className="m-0 text-[13px] text-[#dc2626]" id={fieldProps('namaLengkap').errorId}>
              {errors.namaLengkap}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldProps('email').id}>
            Email <span className="text-[#5141c9]" aria-hidden="true">*</span>
          </label>
          <input
            {...omit(fieldProps('email'))}
            type="email"
            className={`${INPUT} ${errors.email ? 'border-[#dc2626]' : 'border-[#e5e5e5]'}`}
            placeholder="nama@email.com"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={(e) => update('email', e.target.value)}
          />
          {errors.email && (
            <p className="m-0 text-[13px] text-[#dc2626]" id={fieldProps('email').errorId}>
              {errors.email}
            </p>
          )}
        </div>

        {/* Nomor Telepon */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldProps('nomorTelepon').id}>
            Nomor Telepon <span className="text-[#5141c9]" aria-hidden="true">*</span>
          </label>
          <input
            {...omit(fieldProps('nomorTelepon'))}
            type="tel"
            className={`${INPUT} ${errors.nomorTelepon ? 'border-[#dc2626]' : 'border-[#e5e5e5]'}`}
            placeholder="0812xxxxxxxx"
            autoComplete="tel"
            inputMode="tel"
            value={values.nomorTelepon}
            onChange={(e) => update('nomorTelepon', e.target.value)}
          />
          {errors.nomorTelepon && (
            <p className="m-0 text-[13px] text-[#dc2626]" id={fieldProps('nomorTelepon').errorId}>
              {errors.nomorTelepon}
            </p>
          )}
        </div>

        {/* Subjek */}
        <div className="flex min-w-0 flex-col gap-1.5">
          <label className={LABEL} htmlFor={fieldProps('subjek').id}>
            Subjek <span className="text-[#5141c9]" aria-hidden="true">*</span>
          </label>
          <input
            {...omit(fieldProps('subjek'))}
            type="text"
            className={`${INPUT} ${errors.subjek ? 'border-[#dc2626]' : 'border-[#e5e5e5]'}`}
            placeholder="Mis. Pertanyaan reservasi ruangan"
            value={values.subjek}
            onChange={(e) => update('subjek', e.target.value)}
          />
          {errors.subjek && (
            <p className="m-0 text-[13px] text-[#dc2626]" id={fieldProps('subjek').errorId}>
              {errors.subjek}
            </p>
          )}
        </div>

        {/* Pesan */}
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
          <label className={LABEL} htmlFor={fieldProps('pesan').id}>
            Pesan <span className="text-[#5141c9]" aria-hidden="true">*</span>
          </label>
          <textarea
            {...omit(fieldProps('pesan'))}
            className={`${INPUT} min-h-[120px] resize-y leading-normal ${errors.pesan ? 'border-[#dc2626]' : 'border-[#e5e5e5]'}`}
            placeholder="Tuliskan pertanyaan atau kebutuhan Anda di sini..."
            rows={5}
            value={values.pesan}
            onChange={(e) => update('pesan', e.target.value)}
          />
          {errors.pesan && (
            <p className="m-0 text-[13px] text-[#dc2626]" id={fieldProps('pesan').errorId}>
              {errors.pesan}
            </p>
          )}
        </div>

        {/* Persetujuan kebijakan privasi */}
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
          <label
            className="flex cursor-pointer items-start gap-2.5 text-sm leading-relaxed text-[#777777]"
            htmlFor={`${formId}-setujuKebijakanPrivasi`}
          >
            <input
              {...omit(fieldProps('setujuKebijakanPrivasi'))}
              type="checkbox"
              className="mt-[3px] h-4 w-4 shrink-0 rounded accent-[#5141c9]"
              checked={values.setujuKebijakanPrivasi}
              onChange={(e) => update('setujuKebijakanPrivasi', e.target.checked)}
            />
            <span className="text-[#777777]">
              Saya menyetujui{' '}
              <Link to="/kebijakan-privasi" className="font-medium text-[#5141c9] hover:underline">
                Kebijakan Privasi
              </Link>{' '}
              MeeThink. <span className="text-[#5141c9]" aria-hidden="true">*</span>
            </span>
          </label>
          {errors.setujuKebijakanPrivasi && (
            <p className="m-0 text-[13px] text-[#dc2626]" id={`${formId}-setujuKebijakanPrivasi-error`}>
              {errors.setujuKebijakanPrivasi}
            </p>
          )}
        </div>

        {/* Submit */}
        <div className="flex min-w-0 flex-col gap-1.5 sm:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] border border-transparent bg-[#5141c9] px-[22px] py-[13px] text-[15px] font-semibold text-white transition-all duration-200 hover:bg-[#4333b8] hover:shadow-[0_8px_20px_-8px_rgba(81,65,201,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5141c9] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:bg-[#5141c9] disabled:hover:shadow-none"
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
        </div>
      </div>
    </form>
  );
}

// Buang key 'errorId' sebelum spread ke elemen DOM.
function omit(props) {
  return Object.fromEntries(Object.entries(props).filter(([key]) => key !== 'errorId'));
}
