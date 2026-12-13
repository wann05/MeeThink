export default function errorHandler(err, req, res, next) {
  if (err.status) {
    const body = { message: err.message };
    if (err.code) body.code = err.code;
    return res.status(err.status).json(body);
  }
  // Error dari trigger/function Postgres (RAISE EXCEPTION) membawa pesan
  // validasi bisnis yang jelas; kembalikan sebagai 400 agar tampil terbaca
  // di frontend, bukan 500 generik.
  if (err.code === "P0001") {
    return res.status(400).json({ message: err.message, code: err.code });
  }
  console.error(err);
  res.status(500).json({ message: "Terjadi kesalahan pada server" });
}
