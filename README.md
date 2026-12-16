# Proyek Akhir PBP

Proyek ini adalah aplikasi web full-stack yang dibangun dengan arsitektur **React (Vite)** untuk frontend dan **Node.js + Express** untuk backend. Aplikasi ini dirancang untuk memenuhi requirements mata kuliah Pemrograman Berbasis Platform (PBP).

## Deskripsi Singkat

Aplikasi web ini menyediakan fitur autentikasi pengguna, manage data, dan integrasi dengan layanan pihak ketiga seperti pembayaran Midtrans. Sistem dibangun menggunakan teknologi modern dengan fokus pada pengalaman pengguna yang responsif dan antarmuka yang modern.

## Fitur Utama

- **Sistem Autentikasi**: Registrasi, login, dan logout pengguna dengan JWT
- **Manajemen Data**: CRUD operations untuk entitas utama
- **Integrasi Pembayaran**: Sistem pembayaran melalui Midtrans
- **Responsive Design**: Antarmuka yang berjalan baik di desktop dan mobile
- **QR Code Generation**: Generasi QR code untuk berbagai keperluan
- **Email Notifications**: Kirim email melalui Nodemailer
- **Image Processing**: Manipulasi gambar dengan Sharp

## Cara Menjalankan Website (Setup)

### Prasyarat

- Node.js (versi 20+)
- npm atau yarn
- Akun Supabase (untuk database)

### Instalasi Frontend

```bash
cd frontend
npm install
npm run dev
```

### Instalasi Backend

```bash
cd backend
npm install
npm run dev
```

### Konfigurasi Environment

1. Copy `.env.example` ke `.env` di kedua folder `frontend` dan `backend`
2. Isi nilai variable yang sesuai (SECRET_KEY, DATABASE_URL, dll.)
3. Jalankan migrasi database jika perlu

### Aplikasi akan tersedia di

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3000`

## Screenshot Tampilan Website

<img width="1896" height="925" alt="image" src="https://github.com/user-attachments/assets/52f5ef90-1284-43bc-98e8-d08ef447c02c" />


*Tampilan utama aplikasi dengan antarmuka yang modern dan responsif*

*Proyek ini dibangun sebagai bagian dari tugas akhir mata kuliah PBP.*
