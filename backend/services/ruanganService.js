import pool from "../config/database.js";
import AppError from "../utils/AppError.js";
import { ambilFileIdDriveDariUrl } from "../utils/googleDrive.js";
import * as Ruangan from "../models/ruanganModel.js";

const FASILITAS_WAJIB_NAMES = [
  "free wi-fi",
  "ac",
  "stopkontak",
  "free air mineral",
];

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

function normalisasiStatus(value) {
  const kunci = normalisasiTeks(value).replace(/[_-]+/g, " ");
  const status = {
    tersedia: "tersedia",
    "tidak tersedia": "tidak_tersedia",
    "dalam perbaikan": "dalam_perbaikan",
  }[kunci];

  if (!status) {
    throw new AppError("Status ruangan tidak valid", 400, "VALIDATION_ERROR");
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
    throw new AppError("URL foto harus memakai http/https", 400, "VALIDATION_ERROR");
  }
  return url;
}

function petakanFotoLama(existingPhotos = []) {
  const byUrl = new Map();

  for (const photo of existingPhotos) {
    const url = String(photo?.url ?? photo?.photo_url ?? "").trim();
    if (!url) continue;

    const fileId =
      String(photo?.fileId ?? photo?.google_drive_file_id ?? "").trim() ||
      ambilFileIdDriveDariUrl(url);
    byUrl.set(url, fileId);
  }
  return byUrl;
}

function normalisasiSatuFoto(value, fotoLamaByUrl) {
  const isObject = value && typeof value === "object";
  const url = validasiUrlFoto(
    isObject ? value.url ?? value.photo_url : value,
  );
  if (!url) return null;

  const fileIdDariPayload = isObject
    ? String(value.fileId ?? value.google_drive_file_id ?? "").trim()
    : "";
  const fileId =
    fileIdDariPayload ||
    fotoLamaByUrl.get(url) ||
    ambilFileIdDriveDariUrl(url) ||
    null;

  return { url, fileId };
}

function normalisasiPhotos(value, existingPhotos = []) {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    throw new AppError("Data foto tidak valid", 400, "VALIDATION_ERROR");
  }
  if (value.length > 3) {
    throw new AppError("Maksimal 3 foto ruangan", 400, "VALIDATION_ERROR");
  }

  const fotoLamaByUrl = petakanFotoLama(existingPhotos);
  return value
    .map((photo) => normalisasiSatuFoto(photo, fotoLamaByUrl))
    .filter(Boolean);
}

function normalisasiFasilitas(value) {
  if (value == null) return [];
  if (!Array.isArray(value)) {
    throw new AppError("Data fasilitas tidak valid", 400, "VALIDATION_ERROR");
  }

  const ids = value.map((id) => normalisasiId(id, "Fasilitas"));
  return [...new Set(ids)];
}

function validasiPayload(
  payload,
  opsi,
  { statusDefault = "tersedia", existingPhotos = [] } = {},
) {
  const name = String(payload?.name ?? "").trim();
  if (!name) {
    throw new AppError("Nama ruangan wajib diisi", 400, "VALIDATION_ERROR");
  }
  if (name.length > 150) {
    throw new AppError(
      "Nama ruangan maksimal 150 karakter",
      400,
      "VALIDATION_ERROR",
    );
  }

  const description = String(payload?.description ?? "").trim();
  if (!description) {
    throw new AppError("Deskripsi ruangan wajib diisi", 400, "VALIDATION_ERROR");
  }

  const caption = String(payload?.caption ?? "").trim();
  if (caption.length > 255) {
    throw new AppError(
      "Caption ruangan maksimal 255 karakter",
      400,
      "VALIDATION_ERROR",
    );
  }

  const categoryId = normalisasiId(
    payload?.category_id ?? payload?.categoryId,
    "Kategori",
  );
  const jenisId = normalisasiId(
    payload?.jenis_id ?? payload?.jenisId,
    "Jenis ruangan",
  );

  if (!opsi.kategori.some((item) => String(item.id) === categoryId)) {
    throw new AppError("Kategori tidak ditemukan", 400, "VALIDATION_ERROR");
  }
  if (!opsi.jenis.some((item) => String(item.id) === jenisId)) {
    throw new AppError("Jenis ruangan tidak ditemukan", 400, "VALIDATION_ERROR");
  }

  const capacityMax = Number(payload?.capacity_max ?? payload?.capacityMax);
  if (!Number.isInteger(capacityMax) || capacityMax < 1) {
    throw new AppError(
      "Kapasitas maksimum minimal 1",
      400,
      "VALIDATION_ERROR",
    );
  }

  const pricePerHour = Number(
    payload?.price_per_hour ?? payload?.pricePerHour ?? payload?.price,
  );
  if (!Number.isFinite(pricePerHour) || pricePerHour <= 0) {
    throw new AppError("Harga per jam wajib diisi", 400, "VALIDATION_ERROR");
  }

  const status = normalisasiStatus(payload?.status ?? statusDefault);
  const photos = normalisasiPhotos(payload?.photos, existingPhotos);
  const fasilitas = normalisasiFasilitas(payload?.fasilitas);

  const fasilitasTersedia = new Set(opsi.fasilitas.map((item) => String(item.id)));
  for (const id of fasilitas) {
    if (!fasilitasTersedia.has(id)) {
      throw new AppError("Fasilitas tidak ditemukan", 400, "VALIDATION_ERROR");
    }
  }

  return {
    name,
    caption: caption || null,
    description,
    categoryId,
    jenisId,
    capacityMax,
    pricePerHour,
    status,
    photos,
    fasilitas,
  };
}

function gabungkanFasilitasWajib(fasilitas, fasilitasWajib) {
  const hasil = new Set(fasilitas);
  for (const id of fasilitasWajib) hasil.add(String(id));
  return [...hasil];
}

export async function ambilOpsiRuangan() {
  const [kategori, jenis, fasilitas] = await Promise.all([
    Ruangan.getKategori(),
    Ruangan.getJenis(),
    Ruangan.getFasilitas(),
  ]);

  const fasilitasWajib = [];
  const fasilitasWajibTidakDitemukan = [];

  for (const nama of FASILITAS_WAJIB_NAMES) {
    const ditemukan = fasilitas.find(
      (item) => normalisasiTeks(item.name) === nama,
    );

    if (ditemukan) fasilitasWajib.push(String(ditemukan.id));
    else fasilitasWajibTidakDitemukan.push(nama);
  }

  return { kategori, jenis, fasilitas, fasilitasWajib, fasilitasWajibTidakDitemukan };
}

function pecahCatatan(value) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function ambilCatatanReservasi() {
  const keys = ["catatan_pembayaran", "catatan_penggunaan"];
  const rows = await Ruangan.getPengaturanByKeys(keys);
  const byKey = new Map(rows.map((row) => [row.key, row.value]));

  return {
    catatan_pembayaran: pecahCatatan(byKey.get("catatan_pembayaran")),
    catatan_penggunaan: pecahCatatan(byKey.get("catatan_penggunaan")),
  };
}

function parseWaktuKetersediaan(query) {
  const date = String(query?.date ?? "").slice(0, 10);
  const startTime = String(query?.startTime ?? query?.start_time ?? "").trim();
  const endTime = String(query?.endTime ?? query?.end_time ?? "").trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new AppError("Tanggal tidak valid", 400, "VALIDATION_ERROR");
  }
  if (!/^([01]\d|2[0-3]):00$/.test(startTime) || !/^([01]\d|2[0-3]):00$/.test(endTime)) {
    throw new AppError("Jam tidak valid", 400, "VALIDATION_ERROR");
  }

  const startAt = new Date(`${date}T${startTime}:00+07:00`);
  const endAt = new Date(`${date}T${endTime}:00+07:00`);
  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime()) || endAt <= startAt) {
    throw new AppError("Waktu tidak valid", 400, "VALIDATION_ERROR");
  }
  return { startAt, endAt };
}

export async function ambilKetersediaanUnit(id, query) {
  const roomId = normalisasiId(id, "ID ruangan");
  await ambilRuanganById(roomId);

  const { startAt, endAt } = parseWaktuKetersediaan(query);
  const occupiedUnitCodes = await Ruangan.getOccupiedUnitCodes(
    roomId,
    startAt,
    endAt,
  );

  return {
    ruanganId: roomId,
    startAt,
    endAt,
    occupiedUnitCodes,
  };
}

export async function ambilDaftarRuangan() {
  return Ruangan.getAllRuangan();
}

export async function ambilRuanganById(id) {
  const roomId = normalisasiId(id, "ID ruangan");
  const ruangan = await Ruangan.findRuanganById(roomId);

  if (!ruangan) {
    throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
  }
  return ruangan;
}

export async function ambilFotoRuangan(id) {
  const roomId = normalisasiId(id, "ID ruangan");
  const ruangan = await Ruangan.findRuanganById(roomId);

  if (!ruangan) {
    throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
  }

  const rows = await Ruangan.getFotoRuanganByRoomId(roomId);
  return rows.map((row) => ({
    id: String(row.id),
    url: row.photo_url,
    fileId:
      row.google_drive_file_id || ambilFileIdDriveDariUrl(row.photo_url),
    position: row.position,
  }));
}

export async function ambilFileIdMasihDipakai(fileIds, excludeRoomId) {
  const candidates = [
    ...new Set(
      (Array.isArray(fileIds) ? fileIds : [fileIds])
        .map((id) => String(id ?? "").trim())
        .filter(Boolean),
    ),
  ];
  if (!candidates.length) return [];

  const roomId = normalisasiId(excludeRoomId, "ID ruangan");
  const rows = await Ruangan.getFotoRuanganLain(roomId);
  const used = new Set();

  for (const row of rows) {
    const fileId =
      row.google_drive_file_id || ambilFileIdDriveDariUrl(row.photo_url);
    if (fileId) used.add(fileId);
  }
  return candidates.filter((fileId) => used.has(fileId));
}

export async function tambahRuangan(payload) {
  const opsi = await ambilOpsiRuangan();
  if (opsi.fasilitasWajibTidakDitemukan.length > 0) {
    throw new AppError(
      `Fasilitas wajib belum tersedia di database: ${opsi.fasilitasWajibTidakDitemukan.join(", ")}`,
      500,
      "REQUIRED_FACILITY_MISSING",
    );
  }

  const data = validasiPayload(payload, opsi);
  const fasilitas = gabungkanFasilitasWajib(data.fasilitas, opsi.fasilitasWajib);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const ruangan = await Ruangan.createRuangan(data, client);
    await Ruangan.insertFotoRuangan(ruangan.id, data.photos, client);
    await Ruangan.insertFasilitasRuangan(ruangan.id, fasilitas, client);

    const hasil = await Ruangan.findRuanganById(ruangan.id, client);
    if (!hasil) {
      throw new AppError("Ruangan gagal dibuat", 500, "CREATE_FAILED");
    }

    await client.query("COMMIT");
    return hasil;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function ubahRuangan(id, payload) {
  const roomId = normalisasiId(id, "ID ruangan");
  const existing = await Ruangan.findRuanganById(roomId);
  if (!existing) {
    throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
  }

  const opsi = await ambilOpsiRuangan();
  if (opsi.fasilitasWajibTidakDitemukan.length > 0) {
    throw new AppError(
      `Fasilitas wajib belum tersedia di database: ${opsi.fasilitasWajibTidakDitemukan.join(", ")}`,
      500,
      "REQUIRED_FACILITY_MISSING",
    );
  }

  const existingPhotos = await Ruangan.getFotoRuanganByRoomId(roomId);
  const data = validasiPayload(payload, opsi, {
    statusDefault: existing.status,
    existingPhotos,
  });
  const fasilitas = gabungkanFasilitasWajib(data.fasilitas, opsi.fasilitasWajib);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await Ruangan.updateRuangan(roomId, data, client);
    await Ruangan.deleteFotoRuangan(roomId, client);
    await Ruangan.deleteFasilitasRuangan(roomId, client);
    await Ruangan.insertFotoRuangan(roomId, data.photos, client);
    await Ruangan.insertFasilitasRuangan(roomId, fasilitas, client);

    const hasil = await Ruangan.findRuanganById(roomId, client);
    if (!hasil) {
      throw new AppError("Ruangan gagal diperbarui", 500, "UPDATE_FAILED");
    }

    await client.query("COMMIT");
    return hasil;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function ubahStatusRuangan(id, payload) {
  const roomId = normalisasiId(id, "ID ruangan");
  const status = normalisasiStatus(payload?.status);
  const ruangan = await Ruangan.updateStatusRuangan(roomId, status);

  if (!ruangan) {
    throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
  }
  return ambilRuanganById(roomId);
}

export async function hapusRuangan(id) {
  const roomId = normalisasiId(id, "ID ruangan");
  const existing = await Ruangan.findRuanganById(roomId);

  if (!existing) {
    throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await Ruangan.deleteFotoRuangan(roomId, client);
    await Ruangan.deleteFasilitasRuangan(roomId, client);

    const ruangan = await Ruangan.softDeleteRuangan(roomId, client);
    if (!ruangan) {
      throw new AppError("Ruangan tidak ditemukan", 404, "NOT_FOUND");
    }

    await client.query("COMMIT");
    return { id: roomId };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
