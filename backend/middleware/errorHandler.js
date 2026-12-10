export default function errorHandler(err, req, res, next) {
  if (err.status) {
    const body = { message: err.message };
    if (err.code) body.code = err.code;
    return res.status(err.status).json(body);
  }
  console.error(err);
  res.status(500).json({ message: "Terjadi kesalahan pada server" });
}
