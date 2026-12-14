// Default same-origin "/api": di dev/preview diteruskan proxy Vite ke backend
// (vite.config.js), supaya cookie refresh terkirim di semua origin (localhost/IP).
const API_URL = import.meta.env.VITE_API_URL || "/api";

function parseJson(teks) {
  if (!teks) return null;

  try {
    return JSON.parse(teks);
  } catch {
    return null;
  }
}

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = {};
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  if (body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body:
      body !== undefined
        ? isFormData
          ? body
          : JSON.stringify(body)
        : undefined,
  });

  const data = parseJson(await response.text());

  if (!response.ok) {
    const error = new Error(
      data?.message || "Terjadi kesalahan pada server",
    );
    error.status = response.status;
    error.code = data?.code;
    throw error;
  }

  return data;
}

export { API_URL };
