const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";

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

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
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
