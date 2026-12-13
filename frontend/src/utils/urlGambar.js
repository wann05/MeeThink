import { API_URL } from "../context/api.js";

// Gambar disimpan di Google Drive, tetapi URL publik Drive
// (drive.google.com/thumbnail maupun lh3.googleusercontent.com)
// tidak konsisten di browser (sering 429/gagal). Karena itu gambar
// disajikan lewat proxy backend sendiri: GET /api/gambar/:fileId.
function ambilFileIdDrive(url) {
  if (!url || typeof url !== "string") return null;

  const match =
    url.match(/drive\.google\.com\/thumbnail\?id=([^&]+)/) ||
    url.match(/drive\.google\.com\/file\/d\/([^/?#]+)/) ||
    url.match(/googleusercontent\.com\/d\/([^/=?#]+)/) ||
    url.match(/\/gambar\/([A-Za-z0-9_-]{10,128})(?:[/?#]|$)/);

  return match ? match[1] : null;
}

export function urlGambarDrive(url) {
  const fileId = ambilFileIdDrive(url);
  return fileId ? `${API_URL}/gambar/${fileId}` : url;
}

// Cadangan langsung ke CDN Google bila proxy backend gagal.
export function urlGambarLangsungDrive(url) {
  const fileId = ambilFileIdDrive(url);
  return fileId ? `https://lh3.googleusercontent.com/d/${fileId}=w1600` : url;
}

// Fallback untuk <img>: sekali coba URL langsung lh3, sekali retry,
// lalu sembunyikan (kontainer/latar belakangnya yang tampil, bukan
// ikon gambar rusak).
export function tanganiErrorGambar(event) {
  const img = event.currentTarget;
  const langsung = urlGambarLangsungDrive(img.src);

  if (langsung !== img.src && !img.dataset.langsung) {
    img.dataset.langsung = "1";
    img.src = langsung;
    return;
  }

  if (!img.dataset.cobaLagi) {
    img.dataset.cobaLagi = "1";
    img.src = `${img.src.split("?")[0]}?coba=1`;
    return;
  }

  img.style.opacity = "0";
}
