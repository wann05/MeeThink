import AppError from "../utils/AppError.js";
import * as Menu from "../models/menuModel.js";

function normalisasiTeks(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function normalisasiId(value, label) {
  const teks = String(value ?? "").trim();

  if (!/^\d+$/.test(teks) || Number(teks) <= 0) {
    throw new AppError(`${label} tidak valid`, 400, "VALIDATION_ERROR");
  }
  return teks;
}

function normalisasiKategori(value) {
  const kategori = {
    makanan: "makanan",
    minuman: "minuman",
  }[normalisasiTeks(value)];

  if (!kategori) {
    throw new AppError("Kategori menu tidak valid", 400, "VALIDATION_ERROR");
  }
  return kategori;
}

function normalisasiStatus(value) {
  const status = {
    tersedia: "tersedia",
    habis: "habis",
  }[normalisasiTeks(value)];

  if (!status) {
    throw new AppError("Status menu tidak valid", 400, "VALIDATION_ERROR");
  }
  return status;
}

function validasiUrlFoto(value) {
  const url = String(value ?? "").trim();
  if (!url) return "";

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new AppError("URL foto tidak valid", 400, "VALIDATION_ERROR");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new AppError(
      "URL foto harus memakai http/https",
      400,
      "VALIDATION_ERROR",
    );
  }
  return url;
}

function validasiPayload(payload, existing = null) {
  const name = String(payload?.name ?? "").trim();
  if (!name) {
    throw new AppError("Nama menu wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (name.length > 150) {
    throw new AppError(
      "Nama menu maksimal 150 karakter",
      400,
      "VALIDATION_ERROR",
    );
  }

  const price = Number(payload?.price ?? payload?.harga);
  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError("Harga menu wajib diisi", 400, "VALIDATION_ERROR");
  }

  const category = normalisasiKategori(
    payload?.category ?? payload?.kategori ?? existing?.category,
  );
  const status = normalisasiStatus(
    payload?.status ?? existing?.status ?? "tersedia",
  );
  const photoUrl =
    payload?.photo_url !== undefined
      ? validasiUrlFoto(payload.photo_url)
      : validasiUrlFoto(existing?.photo_url);

  return {
    name,
    category,
    price,
    photoUrl: photoUrl || null,
    status,
  };
}

export async function ambilDaftarMenu() {
  return Menu.getAllMenu();
}

export async function ambilMenuById(id) {
  const menuId = normalisasiId(id, "ID menu");
  const menu = await Menu.findMenuById(menuId);

  if (!menu) {
    throw new AppError("Menu tidak ditemukan", 404, "NOT_FOUND");
  }
  return menu;
}

export async function tambahMenu(payload) {
  const data = validasiPayload(payload);
  const menu = await Menu.createMenu(data);

  const hasil = await Menu.findMenuById(menu.id);
  if (!hasil) {
    throw new AppError("Menu gagal dibuat", 500, "CREATE_FAILED");
  }
  return hasil;
}

export async function ubahMenu(id, payload) {
  const menuId = normalisasiId(id, "ID menu");
  const existing = await Menu.findMenuById(menuId);

  if (!existing) {
    throw new AppError("Menu tidak ditemukan", 404, "NOT_FOUND");
  }

  const data = validasiPayload(payload, existing);
  await Menu.updateMenu(menuId, data);

  const hasil = await Menu.findMenuById(menuId);
  if (!hasil) {
    throw new AppError("Menu gagal diperbarui", 500, "UPDATE_FAILED");
  }
  return hasil;
}

export async function adaMenuAktifLainByFileIdFoto(fileId, excludeId) {
  if (!fileId) return false;
  const total = await Menu.countMenuAktifByFileIdFoto(fileId, String(excludeId));
  return total > 0;
}

export async function hapusMenu(id) {
  const menuId = normalisasiId(id, "ID menu");
  const menu = await Menu.softDeleteMenu(menuId);

  if (!menu) {
    throw new AppError("Menu tidak ditemukan", 404, "NOT_FOUND");
  }
  return { id: menuId };
}
