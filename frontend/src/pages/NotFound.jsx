import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section style={{ maxWidth: 720, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
      <h1>Halaman tidak ditemukan</h1>
      <p>Halaman yang Anda tuju belum tersedia atau sudah dipindahkan.</p>
      <p style={{ marginTop: 16 }}>
        <Link to="/kontak" style={{ color: '#5141C9', fontWeight: 600 }}>
          Kembali ke Kontak
        </Link>
      </p>
    </section>
  );
}
