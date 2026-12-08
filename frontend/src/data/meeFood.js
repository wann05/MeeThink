import nasiGoreng from "../assets/img/Nasi-Goreng-telor.jpg";
import mieGoreng from "../assets/img/Mie-Goreng-telor.jpg";
import kentangGoreng from "../assets/img/Kentang-Goreng.jpg";
import rotiBakar from "../assets/img/Roti-Bakar.jpg";
import ayamGeprek from "../assets/img/Nasi-Ayam-Geprek.jpg";
import esTeh from "../assets/img/Es-Teh.jpg";
import kopiSusu from "../assets/img/Kopi-Susu.jpg";
import airMineral from "../assets/img/Air-Mineral.jpg";
import jusJeruk from "../assets/img/Es-Jeruk.jpg";
import pisangGoreng from "../assets/img/Pisang-Goreng.jpg";

export const KATEGORI_MENU_OPTIONS = ["Makanan", "Minuman"];
export const STATUS_MENU_OPTIONS = ["Tersedia", "Habis", "Tidak Tersedia"];
export const STATUS_PESANAN_OPTIONS = [
  "Menunggu Pembayaran",
  "Selesai",
];

const pad = (value) => String(value).padStart(2, "0");

export function formatRupiah(value) {
  return `Rp ${Number(value).toLocaleString("id-ID")}`;
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a, b) {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
  );
}

export function calculateOrderTotal(items) {
  return items.reduce(
    (total, item) => total + Number(item.harga) * Number(item.jumlah),
    0,
  );
}

export function createOrderId(date, seq = null) {
  const datePart = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(
    date.getDate(),
  )}`;
  const suffix =
    seq === null
      ? `${pad(date.getHours())}${pad(date.getMinutes())}${pad(
          date.getSeconds(),
        )}${String(date.getMilliseconds()).padStart(3, "0")}`
      : String(seq).padStart(3, "0");
  return `MF-${datePart}-${suffix}`;
}

const loadedAt = new Date();

function dateAt(dayOffset, hour, minute) {
  const date = new Date(loadedAt);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

export const INITIAL_MENUS = [
  {
    id: "menu-1",
    nama: "Nasi Goreng",
    kategori: "Makanan",
    deskripsi:
      "Nasi goreng kampung dengan telur mata sapi, ayam suwir, dan kerupuk.",
    harga: 25000,
    status: "Tersedia",
    foto: nasiGoreng,
  },
  {
    id: "menu-2",
    nama: "Mie Goreng",
    kategori: "Makanan",
    deskripsi:
      "Mie goreng dengan bumbu manis pedas, telur, dan sayuran segar.",
    harga: 24000,
    status: "Tersedia",
    foto: mieGoreng,
  },
  {
    id: "menu-3",
    nama: "Kentang Goreng",
    kategori: "Makanan",
    deskripsi: "Kentang goreng renyah dengan taburan garam dan saus sambal.",
    harga: 18000,
    status: "Tersedia",
    foto: kentangGoreng,
  },
  {
    id: "menu-4",
    nama: "Roti Bakar",
    kategori: "Makanan",
    deskripsi: "Roti bakar isi cokelat keju, disajikan hangat.",
    harga: 15000,
    status: "Habis",
    foto: rotiBakar,
  },
  {
    id: "menu-5",
    nama: "Ayam Geprek",
    kategori: "Makanan",
    deskripsi: "Ayam crispy dengan sambal bawang pedas dan nasi putih.",
    harga: 28000,
    status: "Tersedia",
    foto: ayamGeprek,
  },
  {
    id: "menu-6",
    nama: "Es Teh",
    kategori: "Minuman",
    deskripsi: "Teh manis dingin dengan es batu, segar untuk menemani makan.",
    harga: 8000,
    status: "Tersedia",
    foto: esTeh,
  },
  {
    id: "menu-7",
    nama: "Kopi Susu",
    kategori: "Minuman",
    deskripsi: "Kopi susu gula aren dengan rasa creamy dan aroma khas.",
    harga: 18000,
    status: "Tersedia",
    foto: kopiSusu,
  },
  {
    id: "menu-8",
    nama: "Air Mineral",
    kategori: "Minuman",
    deskripsi: "Air mineral dingin kemasan botol 600 ml.",
    harga: 6000,
    status: "Tersedia",
    foto: airMineral,
  },
  {
    id: "menu-9",
    nama: "Jus Jeruk",
    kategori: "Minuman",
    deskripsi: "Jus jeruk peras segar tanpa pengawet.",
    harga: 15000,
    status: "Tidak Tersedia",
    foto: jusJeruk,
  },
  {
    id: "menu-10",
    nama: "Pisang Goreng",
    kategori: "Makanan",
    deskripsi: "Pisang goreng crispy dengan topping gula halus.",
    harga: 16000,
    status: "Habis",
    foto: pisangGoreng,
  },
];

function orderItem(menuId, jumlah) {
  const menu = INITIAL_MENUS.find((item) => item.id === menuId);
  return {
    menuId,
    nama: menu.nama,
    harga: menu.harga,
    jumlah,
  };
}

function makeOrder(seq, dayOffset, hour, minute, data) {
  const createdAt = dateAt(dayOffset, hour, minute);
  const id = createOrderId(createdAt, seq);
  return {
    id,
    qrValue: `MEEFOOD-${id}`,
    createdAt,
    items: data.items,
    total: calculateOrderTotal(data.items),
    status: data.status,
    namaPemesan: data.namaPemesan,
    meja: data.meja,
    metodePembayaran: data.metodePembayaran,
  };
}

export const INITIAL_ORDERS = [
  makeOrder(1, 0, 18, 12, {
    namaPemesan: "Alya Putri",
    meja: "Meja 12",
    status: "Selesai",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-1", 2), orderItem("menu-6", 2)],
  }),
  makeOrder(2, 0, 16, 40, {
    namaPemesan: "Rizky Pratama",
    meja: "Meeting Room A",
    status: "Menunggu Pembayaran",
    metodePembayaran: "QRIS",
    items: [
      orderItem("menu-2", 1),
      orderItem("menu-7", 1),
      orderItem("menu-3", 1),
    ],
  }),
  makeOrder(3, 0, 13, 20, {
    namaPemesan: "Nadia Putri",
    meja: "Meja 05",
    status: "Selesai",
    metodePembayaran: "Bayar di Kasir",
    items: [
      orderItem("menu-5", 1),
      orderItem("menu-8", 2),
      orderItem("menu-9", 1),
      orderItem("menu-4", 1),
      orderItem("menu-10", 2),
    ],
  }),
  makeOrder(4, 0, 11, 5, {
    namaPemesan: "Bagas Saputra",
    meja: "Meja 08",
    status: "Menunggu Pembayaran",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-1", 1), orderItem("menu-6", 1)],
  }),
  makeOrder(5, 0, 9, 30, {
    namaPemesan: "Salsabila Rahma",
    meja: "Meja 03",
    status: "Selesai",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-7", 2), orderItem("menu-4", 1)],
  }),
  makeOrder(6, -1, 19, 10, {
    namaPemesan: "Reza Maulana",
    meja: "Meja 15",
    status: "Selesai",
    metodePembayaran: "Bayar di Kasir",
    items: [orderItem("menu-2", 2), orderItem("menu-8", 1)],
  }),
  makeOrder(7, -1, 14, 45, {
    namaPemesan: "Dinda Ayu",
    meja: "Meeting Room B",
    status: "Menunggu Pembayaran",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-5", 2), orderItem("menu-6", 3)],
  }),
  makeOrder(8, -2, 10, 15, {
    namaPemesan: "Fajar Nugroho",
    meja: "Meja 07",
    status: "Selesai",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-1", 1), orderItem("menu-3", 1), orderItem("menu-7", 1)],
  }),
  makeOrder(9, -3, 12, 30, {
    namaPemesan: "Maya Sari",
    meja: "Meja 02",
    status: "Selesai",
    metodePembayaran: "Bayar di Kasir",
    items: [orderItem("menu-10", 2), orderItem("menu-6", 2)],
  }),
  makeOrder(10, -6, 15, 50, {
    namaPemesan: "Rangga Pratama",
    meja: "Meja 11",
    status: "Selesai",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-4", 2), orderItem("menu-9", 2)],
  }),
  makeOrder(11, -12, 11, 20, {
    namaPemesan: "Intan Permata",
    meja: "Study Room C",
    status: "Selesai",
    metodePembayaran: "QRIS",
    items: [orderItem("menu-2", 3), orderItem("menu-8", 3)],
  }),
  makeOrder(12, -20, 16, 5, {
    namaPemesan: "Yoga Saputra",
    meja: "Meja 09",
    status: "Selesai",
    metodePembayaran: "Bayar di Kasir",
    items: [orderItem("menu-5", 1), orderItem("menu-6", 1)],
  }),
];
