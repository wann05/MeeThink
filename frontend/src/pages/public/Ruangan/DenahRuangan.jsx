// Denah ruangan berdasarkan jenis ruangan dari database.
// Individual Desk memakai denah meja; jenis lain memakai denah area ruangan.

// Denah ruangan memakai koordinat 100 x 64
const PLAN_HEIGHT = 64;
const planPct = (value) => `${(value / PLAN_HEIGHT) * 100}%`;

// 43 meja: id = label, x/y adalah titik tengah dalam persen terhadap frame denah
const SEATS = [
  // A1 - A7 (x = 8)
  { id: "A1", label: "A1", x: 8, y: 8.5 },
  { id: "A2", label: "A2", x: 8, y: 21.9 },
  { id: "A3", label: "A3", x: 8, y: 35.3 },
  { id: "A4", label: "A4", x: 8, y: 48.5 },
  { id: "A5", label: "A5", x: 8, y: 61.3 },
  { id: "A6", label: "A6", x: 8, y: 73.3 },
  { id: "A7", label: "A7", x: 8, y: 84 },
  // B1 - B4 (y = 8.5)
  { id: "B1", label: "B1", x: 29, y: 8.5 },
  { id: "B2", label: "B2", x: 43, y: 8.5 },
  { id: "B3", label: "B3", x: 57, y: 8.5 },
  { id: "B4", label: "B4", x: 71, y: 8.5 },
  // C1 - C7 (x = 92)
  { id: "C1", label: "C1", x: 92, y: 8.5 },
  { id: "C2", label: "C2", x: 92, y: 21.9 },
  { id: "C3", label: "C3", x: 92, y: 35.3 },
  { id: "C4", label: "C4", x: 92, y: 48.5 },
  { id: "C5", label: "C5", x: 92, y: 61.3 },
  { id: "C6", label: "C6", x: 92, y: 73.3 },
  { id: "C7", label: "C7", x: 92, y: 84.6 },
  // D1 - D5 (x = 26)
  { id: "D1", label: "D1", x: 26, y: 28 },
  { id: "D2", label: "D2", x: 26, y: 41.2 },
  { id: "D3", label: "D3", x: 26, y: 53.8 },
  { id: "D4", label: "D4", x: 26, y: 66.2 },
  { id: "D5", label: "D5", x: 26, y: 78.7 },
  // E1 - E5 (x = 40.7)
  { id: "E1", label: "E1", x: 40.7, y: 28 },
  { id: "E2", label: "E2", x: 40.7, y: 41.2 },
  { id: "E3", label: "E3", x: 40.7, y: 53.8 },
  { id: "E4", label: "E4", x: 40.7, y: 66.2 },
  { id: "E5", label: "E5", x: 40.7, y: 78.7 },
  // F1 - F5 (x = 59.7)
  { id: "F1", label: "F1", x: 59.7, y: 28 },
  { id: "F2", label: "F2", x: 59.7, y: 41.2 },
  { id: "F3", label: "F3", x: 59.7, y: 53.8 },
  { id: "F4", label: "F4", x: 59.7, y: 66.2 },
  { id: "F5", label: "F5", x: 59.7, y: 78.7 },
  // G1 - G5 (x = 74.8)
  { id: "G1", label: "G1", x: 74.8, y: 28 },
  { id: "G2", label: "G2", x: 74.8, y: 41.2 },
  { id: "G3", label: "G3", x: 74.8, y: 53.8 },
  { id: "G4", label: "G4", x: 74.8, y: 66.2 },
  { id: "G5", label: "G5", x: 74.8, y: 78.7 },
];

/* ---------------- Seat ---------------- */

function Seat({ seat, selected, occupied, onSelect }) {
  const status = occupied ? "terisi" : selected ? "dipilih" : "tersedia";

  return (
    <button
      type="button"
      aria-label={`Meja ${seat.id} - ${status}`}
      aria-pressed={selected}
      disabled={occupied}
      onClick={() => onSelect(seat.id)}
      style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
      className={`absolute flex aspect-square w-[8.4%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border text-[11px] font-medium font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/50 focus-visible:ring-offset-1 md:text-sm ${occupied
          ? "cursor-not-allowed border-[#F3B9B9] bg-[#FDE2E2] text-[#B45454]"
          : selected
            ? "border-[#5FBF8A] bg-[#DDF7E8] text-[#1F7A4D]"
            : "border-gray-300 bg-white text-gray-600 hover:border-[#5B3FD9] hover:text-[#5B3FD9]"
        }`}
    >
      {seat.label}
    </button>
  );
}

/* ---------------- Seat Map ---------------- */

// Garis sekat denah (persen)
const TOP_VERTICAL_DIVIDERS = [21.9, 35.9, 50, 63.9, 78];
const LEFT_HORIZONTAL_DIVIDERS = [15, 28.5, 41.9, 54.7, 67.2, 78.9];
const RIGHT_HORIZONTAL_DIVIDERS = LEFT_HORIZONTAL_DIVIDERS;
const MIDDLE_HORIZONTAL_DIVIDERS = [34.8, 47.7, 60, 72.3];

function SeatMap({ selectedSeat, onSelect, occupiedSeats = [] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <div className="relative mx-auto aspect-[1240/1265] w-full min-w-[480px] max-w-[560px] border-l-[3px] border-r-[3px] border-t-[3px] border-[#D9D9D9] bg-[#F7F7F7]">
        {/* Garis sekat */}
        {TOP_VERTICAL_DIVIDERS.map((left) => (
          <div
            key={`top-v-${left}`}
            className="pointer-events-none absolute w-[3px] -translate-x-1/2 bg-[#D9D9D9]"
            style={{ left: `${left}%`, top: "1.5%", height: "13.3%" }}
          />
        ))}

        {LEFT_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`left-h-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: 0, top: `${top}%`, width: "14.8%" }}
          />
        ))}

        {RIGHT_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`right-h-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: "85.5%", top: `${top}%`, width: "14.5%" }}
          />
        ))}

        {MIDDLE_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`mid-de-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: "19.2%", top: `${top}%`, width: "27.7%" }}
          />
        ))}

        {MIDDLE_HORIZONTAL_DIVIDERS.map((top) => (
          <div
            key={`mid-fg-${top}`}
            className="pointer-events-none absolute h-[3px] -translate-y-1/2 bg-[#D9D9D9]"
            style={{ left: "53.2%", top: `${top}%`, width: "27.8%" }}
          />
        ))}

        {[33, 67.1].map((left) => (
          <div
            key={`mid-v-${left}`}
            className="pointer-events-none absolute w-[3px] -translate-x-1/2 bg-[#D9D9D9]"
            style={{ left: `${left}%`, top: "21.3%", height: "64.1%" }}
          />
        ))}

        {/* Dinding bawah dengan celah pintu di tengah */}
        <div
          className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
          style={{ left: 0, bottom: 0, width: "40%" }}
        />
        <div
          className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
          style={{ left: "59.5%", bottom: 0, width: "40.5%" }}
        />
        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-xs text-gray-500"
          style={{ left: "50%", top: "94%" }}
        >
          Pintu
        </span>

        {/* Meja */}
        {SEATS.map((seat) => (
          <Seat
            key={seat.id}
            seat={seat}
            selected={selectedSeat === seat.id}
            occupied={occupiedSeats.includes(seat.id)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------- Denah Ruangan (selain Individual Desk) ---------------- */

// Individual Desk tetap memakai SeatMap. Lima jenis lainnya memakai
// denah area ruangan sesuai jenis ruangan dari database.
const ROOM_STATUS_LABEL = {
  available: "Tersedia",
  unavailable: "Tidak Tersedia",
};

// Tata letak tiap kategori. Koordinat x/w dalam persen (0-100),
// y/h dalam satuan denah 0-64.
const ROOM_MAP_CONFIG = {
  study: {
    capacity: "2-4 Orang",
    rooms: [
      { code: "SR01", x: 6, y: 4, w: 28, h: 24, doorSide: "bottom" },
      { code: "SR02", x: 36, y: 4, w: 28, h: 24, doorSide: "bottom" },
      { code: "SR03", x: 66, y: 4, w: 28, h: 24, doorSide: "bottom" },
      { code: "SR04", x: 6, y: 34, w: 28, h: 26, doorSide: "top" },
      { code: "SR05", x: 36, y: 34, w: 28, h: 26, doorSide: "top" },
    ],
    corridors: [{ orientation: "horizontal", at: 31, from: 6, to: 94 }],
    labels: [
      { text: "Lorong", x: 50, y: 31 },
      { text: "Lobby", x: 80, y: 41 },
    ],
    entrance: { x: 80, y: 55, side: "bottom" },
  },
  discussion: {
    capacity: "4-8 Orang",
    rooms: [
      { code: "DR01", x: 8, y: 4, w: 27, h: 24, doorSide: "bottom" },
      { code: "DR02", x: 37, y: 4, w: 27, h: 24, doorSide: "bottom" },
      { code: "DR03", x: 66, y: 4, w: 27, h: 24, doorSide: "bottom" },
      { code: "DR04", x: 8, y: 36, w: 27, h: 24, doorSide: "top" },
      { code: "DR05", x: 37, y: 36, w: 27, h: 24, doorSide: "top" },
      { code: "DR06", x: 66, y: 36, w: 27, h: 24, doorSide: "top" },
    ],
    corridors: [{ orientation: "horizontal", at: 32, from: 0, to: 93 }],
    labels: [{ text: "Lorong", x: 50, y: 32 }],
    entrance: { x: 12, y: 32, side: "left" },
  },
  meeting: {
    capacity: "6-12 Orang",
    rooms: [
      { code: "MR01", x: 6, y: 4, w: 36, h: 22, doorSide: "right" },
      { code: "MR02", x: 58, y: 4, w: 36, h: 22, doorSide: "left" },
      { code: "MR03", x: 6, y: 38, w: 36, h: 22, doorSide: "right" },
      { code: "MR04", x: 58, y: 38, w: 36, h: 22, doorSide: "left" },
    ],
    corridors: [
      { orientation: "vertical", at: 50, from: 0, to: 64 },
      { orientation: "horizontal", at: 32, from: 6, to: 94 },
    ],
    labels: [{ text: "Lorong", x: 50, y: 32 }],
    entrance: { x: 50, y: 58, side: "bottom" },
  },
  conference: {
    capacity: "12-20 Orang",
    rooms: [
      { code: "CR01", x: 6, y: 4, w: 38, h: 48, doorSide: "right" },
      { code: "CR02", x: 56, y: 4, w: 38, h: 48, doorSide: "left" },
    ],
    corridors: [
      { orientation: "vertical", at: 50, from: 4, to: 64 },
      { orientation: "horizontal", at: 58, from: 6, to: 94 },
    ],
    labels: [{ text: "Lorong", x: 50, y: 38 }],
    entrance: { x: 50, y: 58, side: "bottom" },
  },
  workshop: {
    capacity: "15-30 Orang",
    rooms: [
      { code: "WR01", x: 4, y: 4, w: 44, h: 48, doorSide: "bottom" },
      { code: "WR02", x: 52, y: 4, w: 44, h: 48, doorSide: "bottom" },
    ],
    corridors: [{ orientation: "horizontal", at: 58, from: 4, to: 96 }],
    labels: [{ text: "Lorong", x: 28, y: 58 }],
    entrance: { x: 50, y: 58, side: "bottom" },
  },
};

function RoomMap({ type, selectedRoom, onSelect, occupiedCodes = [] }) {
  const config = ROOM_MAP_CONFIG[type];

  if (!config) return null;

  const entrance = config.entrance;
  const bottomEntrance = entrance.side === "bottom";
  const gapFrom = entrance.x - 5;
  const gapTo = entrance.x + 5;

  return (
    <div className="mt-6 overflow-x-auto">
      <div className="relative mx-auto aspect-[100/64] w-full min-w-[480px] max-w-[560px] border-l-[3px] border-r-[3px] border-t-[3px] border-[#D9D9D9] bg-[#F7F7F7]">
        {/* Dinding bawah dengan celah pintu */}
        {bottomEntrance ? (
          <>
            <div
              className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
              style={{ left: 0, bottom: 0, width: `${gapFrom}%` }}
            />
            <div
              className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
              style={{ left: `${gapTo}%`, bottom: 0, width: `${100 - gapTo}%` }}
            />
          </>
        ) : (
          <>
            <div
              className="pointer-events-none absolute h-[3px] bg-[#D9D9D9]"
              style={{ left: 0, bottom: 0, width: "100%" }}
            />
            <div
              className="pointer-events-none absolute -left-[3px] w-[3px] bg-white"
              style={{ top: planPct(entrance.y - 4), height: planPct(8) }}
            />
          </>
        )}

        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-xs text-gray-500"
          style={{
            left: bottomEntrance ? `${entrance.x}%` : "8%",
            top: bottomEntrance ? "94%" : planPct(entrance.y),
          }}
        >
          Pintu
        </span>

        {/* Area ruangan */}
        {config.rooms.map((area) => {
          const status = occupiedCodes.includes(area.code)
            ? "unavailable"
            : "available";
          const selectable = status === "available";
          const selected = selectedRoom === area.code;

          return (
            <button
              key={area.code}
              type="button"
              disabled={!selectable}
              aria-pressed={selected}
              aria-label={`${area.code} - ${ROOM_STATUS_LABEL[status]}`}
              onClick={() => onSelect(area.code)}
              style={{
                left: `${area.x}%`,
                top: planPct(area.y),
                width: `${area.w}%`,
                height: planPct(area.h),
              }}
              className={`absolute flex items-center justify-center rounded-lg border text-[11px] font-medium font-[inherit] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5B3FD9]/50 focus-visible:ring-offset-1 md:text-sm ${!selectable
                  ? "cursor-not-allowed border-[#F3B9B9] bg-[#FDE2E2] text-[#B45454]"
                  : selected
                    ? "border-[#5FBF8A] bg-[#DDF7E8] text-[#1F7A4D]"
                    : "border-gray-300 bg-white text-gray-600 hover:border-[#5B3FD9] hover:text-[#5B3FD9]"
                }`}
            >
              {area.code}
            </button>
          );
        })}
      </div>
    </div>
  );
}
function normalisasiJenisDenah(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function jenisDenahDariRoom(room) {
  const jenisById = {
    1: "individual",
    2: "study",
    3: "discussion",
    4: "meeting",
    5: "conference",
    6: "workshop",
  };
  const namaJenis = normalisasiJenisDenah(
    room?.jenisName || room?.jenis || room?.kategori || "",
  );

  if (namaJenis.includes("individual") || namaJenis.includes("individu")) {
    return "individual";
  }
  if (namaJenis.includes("study")) return "study";
  if (namaJenis.includes("discussion")) return "discussion";
  if (namaJenis.includes("meeting")) return "meeting";
  if (namaJenis.includes("conference")) return "conference";
  if (namaJenis.includes("workshop")) return "workshop";

  return jenisById[String(room?.jenisId ?? "")] ?? null;
}

export default function DenahRuangan({
  room,
  selectedSeat,
  onSelect,
  occupiedUnitCodes = [],
}) {
  const jenisDenah = jenisDenahDariRoom(room);

  if (jenisDenah === "individual") {
    return (
      <SeatMap
        selectedSeat={selectedSeat}
        onSelect={onSelect}
        occupiedSeats={occupiedUnitCodes}
      />
    );
  }

  if (jenisDenah) {
    return (
      <RoomMap
        type={jenisDenah}
        selectedRoom={selectedSeat}
        onSelect={onSelect}
        occupiedCodes={occupiedUnitCodes}
      />
    );
  }

  return (
    <div className="mt-6 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center text-sm text-gray-500">
      Denah untuk jenis ruangan ini belum tersedia.
    </div>
  );
}
