// Helper harga ruangan MeeThink.
// Data ruangan (daftar, detail, fasilitas) diambil dari API backend;
// file ini hanya menyediakan formatPrice yang dipakai halaman-halaman.
// (Array rooms statis dan helper lamanya sudah dihapus karena tidak
// pernah diimpor — semua halaman kini memakai data dari API.)

export function formatPrice(value) {
  return Number(value).toLocaleString("en-US");
}
