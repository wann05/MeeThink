import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function kirimEmailOtp({ to, otp }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER dan EMAIL_PASS belum diatur di .env");
  }

  await transporter.sendMail({
    from: `"MeeThink" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Kode OTP Verifikasi Email",
    text: `Kode OTP Anda adalah ${otp}. Kode ini berlaku selama 5 menit dan hanya dapat digunakan satu kali.`,
  });
}
