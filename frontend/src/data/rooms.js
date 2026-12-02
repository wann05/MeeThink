// ============================================================
// Data ruangan MeeThink
// Sumber data tunggal untuk halaman Ruangan (daftar) dan
// DetailRuangan supaya ruangan yang dipilih tetap konsisten.
// ============================================================

export const rooms = [
  {
    id: "room-1",
    nama: "Individual Desk",
    deskripsi: "Sendirian aja tapi nyaman!",
    deskripsiPanjang:
      "Desain meja individu yang lebih memberikan privasi untuk meningkatkan fokus dan konsentrasi saat bekerja sendiri.",
    kategori: "Individu",
    kapasitasMin: 1,
    kapasitasMax: 1,
    fasilitas: ["Partisi Privasi", "Meja Fleksibel"],
    harga: 10000,
    priceUnit: "/jam/meja",
    imageUrl: "/images/individualroom.jpg",
    photos: [
      "/images/individual-desk-1.jpg",
      "/images/individual-desk-2.jpg",
      "/images/individual-desk-3.jpg",
    ],
  },
  {
    id: "room-2",
    nama: "Study Room",
    deskripsi: "Belajar bareng, tanpa gangguan!",
    deskripsiPanjang:
      "Ruang belajar berkelompok yang tenang dan nyaman, cocok untuk belajar bersama teman tanpa gangguan.",
    kategori: "Kelompok",
    kapasitasMin: 2,
    kapasitasMax: 4,
    fasilitas: ["Partisi Privasi", "Ruang Tertutup", "Meja Fleksibel"],
    harga: 35000,
    priceUnit: "/jam",
    imageUrl: "/images/Studyroom.jpg",
    photos: [
      "/images/Studyroom.jpg",
      "/images/ruang-group.jpg",
      "/images/ruang-focus.jpg",
    ],
  },
  {
    id: "room-3",
    nama: "Discussion Room",
    deskripsi: "Ide mengalir, diskusi makin seru!",
    deskripsiPanjang:
      "Ruang diskusi yang mendukung kolaborasi, dilengkapi whiteboard dan perangkat suara agar ide mengalir lebih lancar.",
    kategori: "Kelompok",
    kapasitasMin: 4,
    kapasitasMax: 8,
    fasilitas: ["Whiteboard", "Speaker dan Mikrofon", "Meja Fleksibel"],
    harga: 60000,
    priceUnit: "/jam",
    imageUrl: "/images/Discusionroom.jpg",
    photos: [
      "/images/Discusionroom.jpg",
      "/images/ruang-group.jpg",
      "/images/ruang-meeting.jpg",
    ],
  },
  {
    id: "room-4",
    nama: "Meeting Room",
    deskripsi: "Rapat lancar, kesan profesional!",
    deskripsiPanjang:
      "Ruang rapat privat dengan tata letak profesional, cocok untuk pertemuan tim, presentasi, dan diskusi kerja.",
    kategori: "Meeting",
    kapasitasMin: 6,
    kapasitasMax: 12,
    fasilitas: [
      "Partisi Privasi",
      "Ruang Tertutup",
      "Whiteboard",
      "Proyektor / Layar TV",
      "Meja Fleksibel",
    ],
    harga: 100000,
    priceUnit: "/jam",
    imageUrl: "/images/Meetingroom.jpg",
    photos: [
      "/images/Meetingroom.jpg",
      "/images/ruang-meeting.jpg",
      "/images/ruang-group.jpg",
    ],
  },
  {
    id: "room-5",
    nama: "Conference Room",
    deskripsi: "Panggung besar untuk ide besar!",
    deskripsiPanjang:
      "Ruang konferensi luas dengan fasilitas presentasi dan video conference, siap untuk pertemuan berskala besar.",
    kategori: "Meeting",
    kapasitasMin: 12,
    kapasitasMax: 20,
    fasilitas: [
      "Ruang Tertutup",
      "Whiteboard",
      "Proyektor / Layar TV",
      "Speaker dan Mikrofon",
      "Video Conference",
      "Meja Fleksibel",
    ],
    harga: 200000,
    priceUnit: "/jam",
    imageUrl: "/images/conferenseroom.jpg",
    photos: [
      "/images/conferenseroom.jpg",
      "/images/ruang-meeting.jpg",
      "/images/ruang-group.jpg",
    ],
  },
  {
    id: "room-6",
    nama: "Workshop Room",
    deskripsi: "Belajar, berlatih, berkarya bersama!",
    deskripsiPanjang:
      "Ruang workshop yang fleksibel untuk pelatihan, kelas, dan kegiatan kolaboratif dalam kelompok besar.",
    kategori: "Meeting",
    kapasitasMin: 15,
    kapasitasMax: 30,
    fasilitas: [
      "Partisi Privasi",
      "Ruang Tertutup",
      "Whiteboard",
      "Proyektor / Layar TV",
      "Speaker dan Mikrofon",
      "Video Conference",
      "Meja Fleksibel",
    ],
    harga: 250000,
    priceUnit: "/jam",
    imageUrl: "/images/workshoproom.jpg",
    photos: [
      "/images/workshoproom.jpg",
      "/images/ruang-group.jpg",
      "/images/ruang-meeting.jpg",
    ],
  },
];

export const RULES_BY_CATEGORY = {
  Individu: [
    "Ruangan hanya digunakan untuk aktivitas individu.",
    "Pengguna wajib menjaga ketenangan dan tidak mengganggu pengguna lain.",
    "Dilarang berbicara melalui telepon dengan suara keras.",
    "Pengguna wajib menjaga kebersihan meja dan area kerja.",
    "Dilarang memindahkan partisi atau fasilitas meja tanpa izin.",
    "Pengguna wajib meninggalkan meja sesuai batas waktu reservasi.",
  ],
  Kelompok: [
    "Ruangan digunakan sesuai jumlah kapasitas yang tertera.",
    "Pengguna wajib menjaga ketenangan agar tidak mengganggu ruangan lain.",
    "Kebersihan ruangan dan fasilitas wajib dijaga bersama.",
    "Dilarang memindahkan fasilitas ruangan tanpa izin.",
    "Pengguna wajib meninggalkan ruangan sesuai batas waktu reservasi.",
  ],
  Meeting: [
    "Ruangan digunakan sesuai keperluan meeting dan kapasitas yang tertera.",
    "Pengguna wajib menjaga ketenangan di sekitar area meeting.",
    "Fasilitas presentasi digunakan dengan hati-hati dan dikembalikan semula.",
    "Dilarang membawa makanan atau minuman yang berisiko mengotori ruangan.",
    "Pengguna wajib meninggalkan ruangan sesuai batas waktu reservasi.",
  ],
};

export function findByRoomId(id) {
  return rooms.find((room) => room.id === id);
}

export function getCapacityLabel(room) {
  return room.kapasitasMin === room.kapasitasMax
    ? `${room.kapasitasMin} orang`
    : `${room.kapasitasMin}-${room.kapasitasMax} orang`;
}

export function formatPrice(value) {
  return Number(value).toLocaleString("en-US");
}
