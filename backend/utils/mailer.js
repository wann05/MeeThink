import { readFileSync } from "node:fs";
import nodemailer from "nodemailer";

// Default: SMTP Gmail. Untuk menghindari folder spam, kirim dari domain
// sendiri (Google Workspace/provider seperti SES/Brevo/SendGrid) dengan
// SPF+DKIM+DMARC yang selaras ke domain pengirim; cukup isi EMAIL_HOST,
// EMAIL_PORT, dan EMAIL_SECURE di .env, tanpa mengubah kode.
const transporter = process.env.EMAIL_HOST
  ? nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT || 587),
      secure: process.env.EMAIL_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    })
  : nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

// Template email OTP (tabel + inline CSS, kompatibel Gmail/Outlook).
// Placeholder: {{NAMA_BRAND}} {{NAMA_USER}} {{KODE_OTP}}
// {{MASA_BERLAKU_MENIT}} {{EMAIL_SUPPORT}} {{TAHUN}}
const templateHtml = readFileSync(
  new URL("./emailTemplates/otp.html", import.meta.url),
  "utf8",
);
const templateText = readFileSync(
  new URL("./emailTemplates/otp.txt", import.meta.url),
  "utf8",
);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderTemplate(template, values, { html = false } = {}) {
  return Object.entries(values).reduce(
    (hasil, [key, value]) =>
      hasil.replaceAll(`{{${key}}}`, html ? escapeHtml(value) : String(value ?? "")),
    template,
  );
}

export async function kirimEmailOtp({ to, otp, namaUser }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER dan EMAIL_PASS belum diatur di .env");
  }

  const brand = process.env.BRAND_NAME?.trim() || "MeeThink";
  const support = process.env.EMAIL_SUPPORT?.trim() || process.env.EMAIL_USER;
  const values = {
    NAMA_BRAND: brand,
    NAMA_USER: String(namaUser ?? "").trim() || "Pengguna",
    KODE_OTP: String(otp ?? ""),
    MASA_BERLAKU_MENIT: "5",
    EMAIL_SUPPORT: support,
    TAHUN: String(new Date().getFullYear()),
  };

  // Template HTML sengaja ramping (tanpa gambar/lampiran, teks tersembunyi,
  // dan font raksasa) agar tidak menyerupai pola spam bagi filter
  // Gmail/MX kampus. Subjek juga tanpa kode OTP. Isi
  // EMAIL_SEND_HTML=false di .env untuk memakai teks polos saja.
  const kirimHtml = process.env.EMAIL_SEND_HTML !== "false";

  await transporter.sendMail({
    from: `"${brand}" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Kode OTP Verifikasi Email",
    text: renderTemplate(templateText, values),
    html: kirimHtml ? renderTemplate(templateHtml, values, { html: true }) : undefined,
  });
}
