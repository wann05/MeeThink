import { Link } from 'react-router-dom';

// Halaman Log In. Tidak ada backend autentikasi di project ini,
// jadi ini placeholder jujur (tidak membuat klaim login berfungsi).
export default function Login() {
  return (
    <section style={{ maxWidth: 480, margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
      <h1>Log In</h1>
      <p>
        Fitur autentikasi belum tersedia di project ini. Kembali ke{' '}
        <Link to="/kontak" style={{ color: '#5141C9', fontWeight: 600 }}>
          halaman Kontak
        </Link>
        .
      </p>
    </section>
  );
}
