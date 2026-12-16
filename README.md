# MeeThink

## I. Deskripsi

MeeThink adalah aplikasi web untuk pemesanan ruangan beserta layanan pesan-antar makanan dan minuman di lokasi (MeeFood). Aplikasi ini menyediakan katalog ruangan, proses reservasi daring, pembayaran melalui payment gateway, tiket elektronik dengan QR, serta modul pengelolaan bagi administrator.

Permasalahan yang ingin diselesaikan adalah proses pemesanan ruangan yang masih manual dan sulit dilacak, mulai dari pengecekan ketersediaan ruangan, pencatatan pemesanan, pembayaran, sampai dengan proses *check-in* peserta. Melalui MeeThink, seluruh proses tersebut dilakukan dalam satu sistem yang terintegrasi.

Target pengguna aplikasi ini adalah:

- **Pengunjung publik**, yang dapat melihat katalog ruangan tanpa perlu memiliki akun.
- **Pengguna terdaftar**, yang melakukan reservasi, pembayaran, pemesanan MeeFood, dan mengelola tiketnya.
- **Administrator**, yang mengelola ruangan, booking, menu, pesanan MeeFood, dan transaksi.

Secara umum, MeeThink menyediakan layanan berikut:

- Katalog ruangan publik lengkap dengan foto, fasilitas, kapasitas, harga per jam, dan aturan penggunaan.
- Reservasi ruangan per unit dengan pengecekan ketersediaan waktu.
- Pembayaran reservasi melalui Midtrans (virtual account bank, QRIS, dan e-wallet sesuai konfigurasi).
- Tiket elektronik berisi QR untuk proses *check-in*.
- Pemesanan makanan dan minuman (MeeFood) yang terikat pada tiket aktif, dengan pembayaran QRIS atau tunai di kasir.
- Panel administrator untuk pengelolaan data dan pemantauan transaksi.

## II. Fitur Utama

### A. Halaman Publik

- **Beranda** — menampilkan informasi layanan MeeThink dan daftar ruangan yang tersedia dari API.
- **Katalog ruangan** — menampilkan seluruh ruangan dengan kategori, kapasitas, dan harga.
- **Detail ruangan** — menampilkan deskripsi, fasilitas, aturan penggunaan, dan foto ruangan.
- **Kontak** — menampilkan informasi kontak, alamat, jam operasional, peta lokasi, serta formulir pesan. Formulir kontak saat ini masih berupa simulasi di sisi frontend dan belum terhubung ke backend.

### B. Autentikasi dan Manajemen Akun

- **Registrasi dengan verifikasi email** — akun baru dibuat dalam keadaan belum terverifikasi, lalu pemiliknya menerima kode OTP 6 digit melalui email (berlaku 5 menit) untuk mengaktifkan akun.
- **Login email dan kata sandi** — autentikasi berbasis JWT (access token) dengan refresh token yang disimpan sebagai cookie `httpOnly`.
- **Login dengan Google** — pengguna dapat masuk dengan akun Google melalui popup OAuth Google dari tombol custom di halaman login/registrasi; verifikasi token dilakukan di backend.
- **Lupa kata sandi** — permintaan kode OTP reset melalui email, verifikasi OTP, lalu pengaturan kata sandi baru.
- **Sesi pengguna** — pembaruan access token melalui endpoint refresh menggunakan cookie refresh token.

### C. Reservasi Ruangan (Pengguna)

- **Pemilihan jadwal dan unit** — pengguna memilih tanggal, jam mulai, dan jam selesai, lalu memilih unit/nomor meja melalui denah ruangan. Ketersediaan unit diperiksa terhadap booking lain pada waktu yang sama.
- **Catatan reservasi** — ketentuan pembayaran dan penggunaan ruangan dimuat dari backend dan ditampilkan pada halaman pemesanan.
- **Tinjauan pesanan** — ringkasan ruangan, jadwal, unit, durasi, dan total biaya sebelum booking dibuat.
- **Pembuatan booking** — booking disimpan terlebih dahulu dengan status awal menunggu pembayaran.
- **Pembayaran** — pembuatan transaksi melalui Midtrans sesuai metode yang dipilih, dilengkapi nomor virtual account/instruksi bayar, pengecekan status pembayaran secara berkala, pembatalan transaksi, dan penanganan kedaluwarsa.
- **Sinkronisasi pembayaran** — status transaksi diperbarui dari sumber kebenaran Midtrans melalui *polling* status dan *webhook* notifikasi pembayaran yang terverifikasi tandatangan (*signature*).

### D. Tiket dan Transaksi Pengguna

- **Tiket saya** — daftar booking milik pengguna beserta status tiketnya, termasuk tampilan khusus ketika data gagal dimuat.
- **Detail tiket** — menampilkan kode QR tiket yang digunakan administrator untuk *check-in*.
- **Riwayat transaksi** — daftar transaksi pembayaran milik pengguna.

### E. MeeFood bagi Pengguna

- **Katalog menu** — menu makanan dan minuman yang berstatus tersedia.
- **Pembuatan pesanan** — pesanan wajib terikat pada tiket yang sudah dibayar dan masih berlaku; item dipilih dari katalog menu.
- **Metode pembayaran pesanan** — pembayaran QRIS (diproses melalui Midtrans) atau bayar di kasir.
- **Riwayat dan status pesanan** — pengguna dapat melihat pesanan MeeFood beserta status pembayaran dan penyelesaian pesanannya.

### F. Pengelolaan Profil dan Pengaturan

- **Profil pengguna** — mengubah nama, nomor telepon, dan foto profil (foto diunggah ke Google Drive dan dikonversi ke format WebP).
- **Ganti kata sandi** — mengubah kata sandi dengan kata sandi lama.
- **Ganti email** — meminta kode OTP ke alamat email baru, lalu mengonfirmasinya untuk mengganti email akun.
- **Hapus akun** — menghapus akun beserta data booking, transaksi, dan pesanan terkait.

### G. Fitur Administrator

- **Dashboard admin** — ringkasan statistik (total booking, pendapatan, pengguna, dan ruangan) serta booking dan transaksi terbaru.
- **Kelola ruangan** — menambah, mengubah, menghapus ruangan, mengubah status ruangan, dan mengelola sampai 3 foto ruangan, fasilitas, kategori, serta jenis ruangan. Foto disimpan di Google Drive dan dikonversi ke WebP.
- **Kelola booking** — melihat seluruh booking dan melakukan *check-in* secara manual atau dengan memindai QR tiket melalui kamera.
- **Kelola MeeFood** — melihat pesanan MeeFood, membuat pesanan manual untuk tamu, memeriksa status pembayaran QRIS, dan mengonfirmasi pembayaran tunai.
- **Kelola menu** — menambah, mengubah, dan menghapus menu beserta kategori, harga, status, dan foto.
- **Kelola transaksi** — melihat daftar seluruh transaksi pembayaran.
- **Pengaturan admin** — mengubah profil admin dan kata sandi.

### H. Layanan Backend dan Integrasi

- **API terstruktur** — backend Express dengan pemisahan layer routes, controllers, services, dan models untuk modul autentikasi, ruangan, menu, reservasi, pembayaran, MeeFood, transaksi, dan gambar.
- **Email OTP** — email verifikasi/reset/ganti email dikirim melalui SMTP Gmail sebagai multipart berisi template HTML ramping (tanpa gambar/lampiran) dan versi teks polos. Isi variabel `EMAIL_SEND_HTML=false` untuk memakai teks polos saja.
- **Proxy gambar** — gambar yang tersimpan di Google Drive disajikan melalui endpoint backend `/api/gambar/:fileId` dengan cache jangka panjang.
- **Pembayaran Midtrans** — pembuatan charge, pemeriksaan status, pembatalan/kedaluwarsa transaksi, dan webhook notifikasi (termasuk callback untuk pesanan MeeFood QRIS).

## III. Teknologi yang Digunakan

| Komponen | Teknologi & Versi |
|---|---|
| Backend | Node.js 22 (sesuai Dockerfile) dengan Express.js 5.3.0 |
| Frontend | React 19.3.1 dan React DOM 19.3.1 |
| Database | PostgreSQL, diakses dengan driver `pg` 8.23.1 (versi server mengikuti `DATABASE_URL`) |
| Build Tool | Vite 8.3.8 dengan `@vitejs/plugin-react` 6.3.0 |
| JavaScript | JavaScript ES Modules (`"type": "module"` pada frontend dan backend) |
| Package Manager | npm (lockfile version 3) |
| Deploy | Docker (`node:22-alpine`) dan Docker Compose |
| Routing | React Router DOM 7.18.7 (frontend) dan Express Router (backend) |
| Authentication | JWT (`jsonwebtoken` 9.0.3) dengan refresh token cookie `httpOnly`; hashing kata sandi dengan `bcryptjs` 3.0.3; OAuth Google dengan `google-auth-library` 11.4.0 |
| Styling | Tailwind CSS 4.3.5 (`@tailwindcss/vite` 4.3.5), font Gilroy |
| Library Pembayaran | `midtrans-client` 1.4.3 |
| Library Email | `nodemailer` 10.6.6 (SMTP Gmail) |
| Library Upload | `multer` 2.5.0 dan `sharp` 0.35.6 (konversi gambar ke WebP) |
| Library QR | `jsqr` 1.4.0 (pemindaian QR) dan `react-qr-code` 2.2.0 (penampilan QR) |
| Library Lainnya | `@iconify/react` 6.0.4, `dotenv` 18.0.10, `cors` 2.8.6, `cookie-parser` 1.4.7 |
| Version Control | Git (repository GitHub) |

Versi di atas adalah versi persis yang terkunci pada `package-lock.json`. Catatan: `@supabase/supabase-js` dan `mysql2` tercantum pada `dependencies` backend, tetapi tidak digunakan pada kode aktif; koneksi database dilakukan dengan `pg`.

## IV. Perihal yang Ingin Disampaikan (Opsional)

### 1. Tujuan Pengembangan

Proyek ini dikembangkan sebagai proyek akhir pengembangan aplikasi web untuk membangun sistem reservasi ruangan yang lengkap, mulai dari katalog ruangan, reservasi, pembayaran daring, tiket QR, layanan MeeFood, sampai panel pengelolaan administrator. Pengembangan dilakukan secara bertahap dengan repository terpisah untuk frontend dan backend dalam satu repository.

### 2. Tantangan yang Dihadapi

- Menghubungkan banyak layanan eksternal dalam satu alur, yaitu Midtrans untuk pembayaran, Google Drive untuk penyimpanan gambar, Google OAuth untuk login sosial, dan SMTP Gmail untuk email OTP.
- Menjaga sesi pengguna tetap berfungsi lintas origin dan perangkat. Cookie refresh token bersifat `httpOnly` dan dibatasi path `/api/auth`, sehingga pada pengembangan lokal frontend diproksi melalui Vite menjadi same-origin agar cookie tetap terkirim setelah halaman dimuat ulang, termasuk saat diakses dari perangkat lain pada jaringan lokal.
- Menyelaraskan status pembayaran dari dua sumber, yaitu *polling* status dari frontend dan *webhook* Midtrans yang harus diverifikasi tandatangannya, termasuk nominal transaksi.
- Mengelola berkas gambar di Google Drive secara konsisten: unggah, konversi ke WebP, penggunaan kembali foto lama, dan penghapusan berkas yang tidak lagi dipakai tanpa menghapus berkas yang masih digunakan data lain.
- Menjaga konsistensi data reservasi, transaksi, dan pesanan MeeFood dalam satu rangkaian transaksi database, termasuk aturan tiket aktif untuk pemesanan MeeFood yang juga ditegakkan oleh trigger pada database.

### 3. Pembelajaran yang Diperoleh

- Pengembangan aplikasi web full-stack dengan pemisahan frontend dan backend, perancangan REST API, dan pembagian layer routes–controllers–services–models.
- Penerapan autentikasi email/kata sandi dengan JWT dan refresh token cookie, verifikasi email dengan OTP, login Google, serta pemisahan hak akses berdasarkan role (pengguna dan administrator).
- Integrasi payment gateway Midtrans, termasuk pembuatan transaksi, instruksi pembayaran, webhook, dan sinkronisasi status.
- Pengelolaan basis data relasional PostgreSQL dengan transaksi, relasi antar tabel booking–transaksi–pesanan, serta fungsi/trigger pada database.
- Konfigurasi deployment menggunakan Docker dan Docker Compose untuk menjalankan frontend dan backend.
- Pendokumentasian proyek dan penerapan praktik version control melalui Git.

### 4. Ucapan Terima Kasih

[Placeholder: nama pihak yang ingin diberikan ucapan terima kasih dapat ditambahkan di sini.]

## V. Screenshot Tampilan Website

- **A. Halaman Beranda**: [Tambahkan screenshot]
- **B. Halaman Katalog Ruangan**: [Tambahkan screenshot]
- **C. Halaman Detail Ruangan**: [Tambahkan screenshot]
- **D. Halaman Detail Pesanan (pilih jadwal dan unit)**: [Tambahkan screenshot]
- **E. Halaman Tinjauan Pesanan**: [Tambahkan screenshot]
- **F. Halaman Metode Pembayaran**: [Tambahkan screenshot]
- **G. Halaman Login**: [Tambahkan screenshot]
- **H. Halaman Register**: [Tambahkan screenshot]
- **I. Halaman Verifikasi Email**: [Tambahkan screenshot]
- **J. Halaman Lupa Kata Sandi**: [Tambahkan screenshot]
- **K. Halaman Dashboard Pengguna**: [Tambahkan screenshot]
- **L. Halaman Tiket Saya**: [Tambahkan screenshot]
- **M. Halaman Detail Tiket**: [Tambahkan screenshot]
- **N. Halaman MeeFood Pengguna**: [Tambahkan screenshot]
- **O. Halaman Riwayat Transaksi**: [Tambahkan screenshot]
- **P. Halaman Profil**: [Tambahkan screenshot]
- **Q. Halaman Pengaturan Pengguna**: [Tambahkan screenshot]
- **R. Halaman Dashboard Administrator**: [Tambahkan screenshot]
- **S. Halaman Kelola Ruangan**: [Tambahkan screenshot]
- **T. Halaman Kelola Booking**: [Tambahkan screenshot]
- **U. Halaman Kelola Mee Food**: [Tambahkan screenshot]
- **V. Halaman Buat Pesanan MeeFood**: [Tambahkan screenshot]
- **W. Halaman Kelola Menu**: [Tambahkan screenshot]
- **X. Halaman Kelola Transaksi**: [Tambahkan screenshot]
- **Y. Halaman Pengaturan Administrator**: [Tambahkan screenshot]
- **Z. Halaman Kontak**: [Tambahkan screenshot]

## VI. Penjelasan Setiap Halaman Website

### A. Halaman Publik

- **Beranda (`/`)** — halaman utama yang memperkenalkan layanan MeeThink dan menampilkan ruangan dari API (data dimuat melalui `GET /api/ruangan`). Route `/tentang-kami` mengarahkan (*redirect*) ke bagian visi dan misi pada beranda (`/#visi-misi`).
- **Katalog Ruangan (`/ruangan`)** — menampilkan daftar ruangan yang dapat dibrowse pengunjung; memilih ruangan membuka halaman detailnya.
- **Detail Ruangan (`/ruangan/:id`)** — menampilkan informasi lengkap satu ruangan (deskripsi, kapasitas, harga per jam, fasilitas, aturan penggunaan, dan foto). Halaman ini tetap dapat dibuka tanpa login.
- **Kontak (`/kontak`)** — menampilkan alamat, kontak, jam operasional, dan peta lokasi (embed Google Maps), dilengkapi formulir pesan. Pengiriman formulir saat ini masih disimulasikan di frontend.

### B. Halaman Reservasi (Wajib Login)

- **Detail Pesanan (`/ruangan/:id/pesan`)** — pengguna memilih tanggal, jam mulai, jam selesai, serta unit melalui denah ruangan. Halaman ini memeriksa unit yang sudah terisi pada jadwal terpilih dan menampilkan catatan reservasi dari backend.
- **Tinjauan Pesanan (`/ruangan/:id/tinjauan`)** — menampilkan ringkasan reservasi dan total biaya; dari halaman inilah booking dibuat ke `POST /api/reservasi`.
- **Metode Pembayaran (`/ruangan/:id/metode-pembayaran`, alias `/metode-pembayaran`)** — pengguna memilih metode pembayaran aktif, membuat transaksi melalui `POST /api/pembayaran/charge`, melihat instruksi bayar (misalnya nomor VA atau QRIS), memantau status pembayaran, dan membatalkan transaksi bila diperlukan.

### C. Halaman Autentikasi

- **Login (`/login`)** — masuk dengan email dan kata sandi, atau dengan tombol "Login dengan Google". Pengguna yang sudah masuk diarahkan keluar dari halaman tamu ini sesuai rolenya.
- **Register (`/register`)** — membuat akun baru; setelah registrasi, pengguna diarahkan ke verifikasi email untuk memasukkan OTP.
- **Verifikasi Email (`/verifikasi-email`)** — memasukkan kode OTP 6 digit. Halaman yang sama dipakai untuk dua mode: verifikasi akun baru (`mode=register`) dan verifikasi reset kata sandi (`mode=reset`), termasuk pengiriman ulang kode dengan jeda waktu (cooldown).
- **Verifikasi Berhasil (`/verifikasi-sukses`)** — halaman tujuan setelah email berhasil diverifikasi.
- **Lupa Kata Sandi (`/forgot-password`)** — setelah OTP reset terverifikasi, halaman ini menerima email dan OTP dari langkah verifikasi untuk menetapkan kata sandi baru.

### D. Halaman Pengguna (`/user`, wajib login ber-role pengguna)

- **Dashboard (`/user/dashboard`)** — ringkasan aktivitas pengguna, termasuk booking dan transaksi miliknya.
- **Tiket Saya (`/user/tiket-saya`)** — daftar tiket/booking milik pengguna beserta statusnya; tersedia tampilan khusus ketika data gagal dimuat.
- **Detail Tiket (`/user/tiket-saya/:ticketId`)** — detail satu tiket beserta kode QR untuk *check-in*.
- **MeeFood (`/user/meefood`)** — memilih menu, membuat pesanan yang terikat pada tiket aktif, membayar via QRIS atau di kasir, serta melihat riwayat dan status pesanan.
- **Riwayat Transaksi (`/user/riwayat-transaksi`)** — daftar riwayat transaksi pembayaran pengguna.
- **Profil (`/user/profil`)** — melihat dan mengubah nama, nomor telepon, dan foto profil.
- **Pengaturan (`/user/pengaturan`)** — mengganti kata sandi, mengganti alamat email melalui OTP, dan menghapus akun.

### E. Halaman Administrator (`/admin`, wajib login ber-role admin)

- **Dashboard (`/admin/dashboard`)** — statistik ringkasan aplikasi serta booking dan transaksi terbaru.
- **Kelola Ruangan (`/admin/kelola-ruangan`)** — mengelola data ruangan (tambah, ubah, hapus, status, foto, fasilitas). Opsi kategori, jenis, dan fasilitas dimuat dari endpoint opsi backend.
- **Kelola Booking (`/admin/kelola-booking`)** — melihat seluruh booking dan melakukan *check-in*, baik manual maupun dengan memindai QR tiket melalui kamera.
- **Kelola Mee Food (`/admin/kelola-mee-food`)** — melihat pesanan MeeFood, memeriksa status pembayarannya, dan mengonfirmasi pembayaran tunai.
- **Buat Pesanan (`/admin/kelola-mee-food/buat-pesanan`)** — membuat pesanan MeeFood secara manual atas nama pemesan pada meja/ruangan tertentu.
- **Kelola Menu (`/admin/kelola-mee-food/kelola-menu`)** — mengelola menu MeeFood (nama, kategori, harga, status, foto).
- **Kelola Transaksi (`/admin/kelola-transaksi`)** — melihat daftar seluruh transaksi pembayaran.
- **Pengaturan (`/admin/pengaturan`)** — mengubah profil admin dan kata sandi.

## VIII. Cara Menjalankan

### Prasyarat

- **Git** — untuk mengkloning repository.
- **Node.js 22 dan npm** — versi Node mengikuti Dockerfile proyek (`node:22-alpine`); npm digunakan sebagai package manager (lockfile version 3).
- **Akses database PostgreSQL** — aplikasi terhubung melalui `DATABASE_URL` (lihat penjelasan Setup Database).
- **(Opsional) Docker dan Docker Compose** — bila ingin menjalankan aplikasi dengan container.
- **Akun dan kredensial layanan eksternal** (sesuai variabel environment backend):
  - SMTP Gmail (alamat email pengirim dan *App Password*).
  - Google OAuth Client ID (dipakai bersama oleh frontend dan backend untuk login Google).
  - Google Drive (Client ID, Client Secret, Refresh Token, dan ID folder tujuan unggahan gambar).
  - Midtrans (Server Key dan Client Key sandbox atau production).

### Langkah-Langkah Setup

**1. Clone Repository**

```bash
git clone https://github.com/wann05/MeeThink.git
cd MeeThink
```

**2. Install Dependencies**

Frontend dan backend adalah dua aplikasi npm yang terpisah, masing-masing dengan `package-lock.json` sendiri:

```bash
cd frontend
npm ci
cd ../backend
npm ci
```

**3. Setup Environment**

Salin file contoh menjadi file `.env` di masing-masing folder, lalu isi nilainya:

```powershell
# PowerShell (di folder frontend dan backend)
Copy-Item .env.example .env
```

```bash
# bash/zsh
cp .env.example .env
```

Variabel environment frontend (`frontend/.env`):

| Variabel | Keterangan |
|---|---|
| `VITE_API_URL` | URL dasar API. Untuk pengembangan lokal isi `/api` agar request diteruskan proxy Vite ke backend (same-origin, cookie refresh tetap terkirim). |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth Client ID untuk login Google; harus sama dengan `GOOGLE_CLIENT_ID` di backend. |

Variabel environment backend (`backend/.env`, berdasarkan `backend/.env.example`):

| Kelompok | Variabel |
|---|---|
| Database & server | `DATABASE_URL`, `PORT` (default 3000) |
| Email | `EMAIL_USER`, `EMAIL_PASS` |
| Autentikasi | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `JWT_ACCESS_EXPIRES`, `JWT_REFRESH_EXPIRES` |
| Aplikasi | `NODE_ENV`, `FRONTEND_URL` (boleh beberapa origin dipisahkan koma), `COOKIE_SAME_SITE` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_DRIVE_FOLDER_ID`, `GOOGLE_DRIVE_CLIENT_ID`, `GOOGLE_DRIVE_CLIENT_SECRET`, `GOOGLE_DRIVE_REFRESH_TOKEN` |
| Midtrans | `MIDTRANS_IS_PRODUCTION`, `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_SIGNATURE_KEY` (opsional), `MIDTRANS_ENABLED_CHANNELS` |

Catatan penulisan `.env`: gunakan format `KEY=value` **tanpa spasi** pada sisi kiri tanda `=`. Parser env-file Docker menolak nama variabel yang mengandung spasi.

**4. Setup Database**

Backend terhubung ke PostgreSQL melalui `DATABASE_URL` menggunakan driver `pg` (`backend/config/database.js`). Repository ini **tidak menyertakan file migrasi skema awal**, sehingga database harus sudah disiapkan (skema lengkap adalah placeholder — minta skema/dump database kepada pengelola proyek). Tabel yang digunakan aplikasi antara lain `pengguna`, `token_verifikasi`, `ruangan`, `kategori`, `jenis`, `fasilitas`, `fasilitas_ruangan`, `foto_ruangan`, `aturan_penggunaan`, `pengaturan`, `booking`, `transaksi`, `metode_pembayaran`, `pesanan_meefood`, `item_pesanan_meefood`, dan `menu`.

Dua berkas pendukung yang tersedia di repository:

- `backend/_migrate_token_purpose.mjs` — skrip idempoten yang menambahkan kolom `purpose` dan `email` beserta indeks pada tabel `token_verifikasi` bila belum ada. Jalankan dari folder `backend` bila kolom tersebut belum tersedia:

  ```bash
  cd backend
  node _migrate_token_purpose.mjs
  ```

- `backend/db/trg_pesanan_meefood_guard.sql` — memperbarui fungsi trigger penjaga insert `pesanan_meefood` (pesanan pengguna wajib memiliki tiket yang sudah dibayar dan masih berlaku). Berkas ini mengasumsikan trigger-nya sudah terpasang pada database; untuk memperbarui fungsinya jalankan:

  ```bash
  psql "$DATABASE_URL" -f backend/db/trg_pesanan_meefood_guard.sql
  ```

**5. Jalankan Aplikasi**

Frontend dan backend dijalankan sebagai dua proses terpisah pada pengembangan lokal. Jalankan backend pada satu terminal:

```bash
cd backend
npm start
```

atau tanpa pemantau perubahan (nodemon) dengan `node server.js`. Backend berjalan pada `http://localhost:3000` (endpoint root `GET /` membalas pesan bahwa API berjalan).

Pada terminal lain jalankan frontend:

```bash
cd frontend
npm run dev
```

Frontend (Vite) berjalan pada `http://localhost:5173`. Request API dari browser menggunakan path `/api` dan diteruskan proxy Vite ke backend port 3000, sehingga frontend dan API tampak same-origin.

Alternatif dengan Docker (memerlukan file `.env` pada `frontend/` dan `backend/`):

```bash
docker compose up --build
```

Perintah tersebut membangun dan menjalankan container backend (`meethink-backend`, port 3000) dan frontend (`meethink-frontend`, port 5173); di dalam Docker, proxy Vite pada container frontend mengarah ke service `backend` melalui variabel `VITE_API_PROXY_TARGET` yang diatur pada `docker-compose.yml`.

Script lain yang tersedia: `npm run build` dan `npm run preview` pada frontend untuk build production dan pratinjau hasil build, serta `npm run lint` untuk menjalankan ESLint. Backend tidak memiliki script pengujian (`npm test` masih berupa placeholder bawaan).
