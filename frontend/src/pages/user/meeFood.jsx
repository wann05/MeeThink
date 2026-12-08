import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { INITIAL_MENUS } from "../../data/meeFood.js";


const TICKET = { title: "Individual Desk", status: "Aktif", desk: "A01", date: "01 Desember 2026" };

const QRIS_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADYAAAAWCAIAAAAEi/i8AAACwElEQVR4XtWXQUgqURSGT9Jm2mRESqRgEkOgMZghBi3chLtRVxKY5sZVrWotuopw2b4GBNcWbXQz1d4o3UaIU4ETTgMSupCZx3sXhvHOfWO93svev/zvued8956Z4zihqip8b1m+N95PTeoRu91uvV4fDAaayTCM1Wod7zGGEE9OTm5vb1dXVzUmj8czXj78FmVZ3t3d9fv9Y8fSa+gWAcBisdzd3ZXLZQBIpVKyLJ+dnWHEDMNEo9F8Pm9+kkgk8vr6en19DQCJREIQhKurK5MtNE1vbW0RAlSdcrnczc3N3t4eiuN5/vT01LjH5/O9Zw5wHJfNZtH2SqWSy+XMj8SyrB5GE+GNfk/5r9RQo7e3t+12u758KBSqVqvI6fV6kUhEW221WkTQWCxWq9WIS5oKhcLa2hoWg5XWNITodrsB8Ft8fn4GgEAggKV4eHggciiKQvT1EkWx3W5jYZOT+IuBRHD1jb68vOQ4bm5uTpKkVCqFXfBIlN+pUCgYl1iW3djYMPojEAHA4XA4nc4/pvm8RiD6fD70zK2vr1MUdXR0BDD00Hg8nqenJ1mWAcDpdB4cHExPTyOsUCikfxjC4fDMzAxGPBgM9vf3zY8xApH5JS1FNBoFAIqiNMfv9xeLRZZlHx8fBUEolUrn5+c2m81YdXFxcWpqCvP7/T7miKKIbzeOokwmg7ZN6HR4eNjpdJCvn4vJZFJV1Uaj4XK50OrS0lKz2URpPzoX397e0uk0hmQ2F7FQk3Z4vV6e5xHl/f091uJPitDozc3Nl5cXLC9N05iDmh4MBpHvcrl4ns9ms91uFwCOj4/z+fzy8jIKm52dZRhmZ2fHBHdlZYW8SvzNIQpr9L8QsdHkafllUhTl4uJCK9doNIylP4BIURT6upmfn/9bZ1AURZIkLdvCwkI8HseST3y3jwaj/oP/Lj8ApMrupp6zA7gAAAAASUVORK5CYII=";

const SECTIONS = [
  { title: "Makanan", kategori: "Makanan" },
  { title: "Minuman", kategori: "Minuman" },
];

const ALL_MENUS = INITIAL_MENUS.map((menu) => ({
  id: menu.id,
  name: menu.nama,
  price: menu.harga,
  image: menu.foto,
  kategori: menu.kategori,
}));

const initialCart = Object.fromEntries(
  SECTIONS.map((section) =>
    ALL_MENUS.find((menu) => menu.kategori === section.kategori),
  )
    .filter(Boolean)
    .map((menu) => [menu.id, 1]),
);
const INITIAL_ACTIVE = Object.keys(initialCart)[0] ?? null;

const idr = (v) => `IDR ${Number(v).toLocaleString("en-US")}`;

function MenuCard({ menu, qty, active, onSelect, onChange }) {
  const selected = qty > 0;
  const showStepper = selected && active;
  return (
    <div
      className={`relative flex h-[78px] items-center rounded-[14px] border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(91,74,228,0.12)] ${
        selected ? "border-[#5B4AE4] bg-[#F6F5FF] shadow-[0_2px_8px_rgba(91,74,228,0.08)]" : "border-[#E4E4E7] bg-white hover:border-[#B9B1F3]"
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`Pilih ${menu.name}`}
        className="absolute inset-0 rounded-[14px] focus-visible:ring-2 focus-visible:ring-[#5B4AE4]/40"
      />
      <div className="pointer-events-none ml-[13px] flex h-[48px] w-[48px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-[#FAFAFA]">
        {menu.image ? (
          <img src={menu.image} alt={menu.name} className="h-full w-full rounded-[10px] object-cover" />
        ) : (
          <Icon icon={menu.kategori === "Minuman" ? "lucide:cup-soda" : "lucide:utensils"} width={30} height={30} />
        )}
      </div>
      <div className={`pointer-events-none ml-[13px] min-w-0 flex-1 pr-[10px] ${showStepper ? "self-start pt-[10px]" : ""}`}>
        <p className={`truncate leading-[18px] ${showStepper ? "text-[12.5px]" : "text-[14px]"} ${selected ? "font-semibold text-[#18181B]" : "font-medium text-[#3F3F46]"}`}>
          {menu.name}
        </p>
        <p className={`mt-0.5 leading-[18px] ${showStepper ? "text-[12px]" : "text-[13px]"} ${selected ? "font-medium text-[#5B4AE4]" : "text-[#71717A]"}`}>
          {idr(menu.price)}
        </p>
      </div>
      {showStepper && (
        <div className="absolute bottom-[10px] right-[12px] flex items-center gap-[6px]">
          <button type="button" aria-label="Kurangi" onClick={() => onChange(-1)} className="flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[#5B4AE4] text-white transition-colors hover:bg-[#4B3AD4]">
            <Icon icon="mdi:minus" width={14} />
          </button>
          <span className="flex h-[22px] min-w-[24px] items-center justify-center rounded-[6px] border border-[#D6D2F8] bg-white px-1 text-[11px] font-medium text-[#18181B]">
            {qty}
          </span>
          <button type="button" aria-label="Tambah" onClick={() => onChange(1)} className="flex h-[22px] w-[22px] items-center justify-center rounded-[6px] bg-[#5B4AE4] text-white transition-colors hover:bg-[#4B3AD4]">
            <Icon icon="mdi:plus" width={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function PaymentOption({ selected, onClick, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`relative flex h-[64px] items-center justify-center gap-[14px] rounded-[14px] border text-[15px] font-medium transition-all duration-200 hover:shadow-[0_8px_20px_rgba(91,74,228,0.12)] active:scale-[0.98] ${
        selected ? "border-[#5B4AE4] bg-[#F6F5FF] text-[#3B2FCF] shadow-[0_2px_8px_rgba(91,74,228,0.08)]" : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:border-[#B9B1F3]"
      }`}
    >
      {selected && (
        <span className="absolute right-3 top-3 flex h-4 w-4 items-center justify-center rounded-full bg-[#5B4AE4]">
          <Icon icon="mdi:check" width={11} className="text-white" />
        </span>
      )}
      {children}
    </button>
  );
}

function Modal({ order, onClose, onConfirm, onFinish }) {
  const qris = order.method === "qris";
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="max-h-full w-full max-w-[460px] overflow-y-auto rounded-[20px] bg-white p-6 shadow-[0_20px_60px_rgba(0,0,0,0.18)]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[22px] font-semibold leading-7 text-[#18181B]">
              {order.done ? "Pesanan Dikonfirmasi" : qris ? "Pembayaran QRIS" : "Bayar di Kasir"}
            </h3>
            <p className="mt-1 text-[13px] text-[#71717A]">
              {TICKET.title} • {TICKET.desk} • {order.code}
            </p>
          </div>
          {!order.done && (
            <button type="button" onClick={onClose} aria-label="Tutup" className="flex h-8 w-8 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]">
              <Icon icon="mdi:close" width={20} />
            </button>
          )}
        </div>
        {qris && !order.done && (
          <div className="mt-5 flex h-[210px] flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-[#D4D4D8] bg-[#FAFAFA] text-center text-[13px] text-[#71717A]">
            <Icon icon="mdi:qrcode-scan" width={42} className="text-[#A1A1AA]" />
            <span>
              Tempat gambar QRIS
              <br />
              dari payment gateway
            </span>
          </div>
        )}
        {order.done && (
          <div className="mt-5 flex items-center gap-3 rounded-[14px] bg-[#F5F4FE] px-4 py-3 text-[14px] text-[#3F3F46]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5B4AE4] text-white">
              <Icon icon="mdi:check" width={20} />
            </span>
            <span>Pesananmu sudah diterima dan akan segera diproses.</span>
          </div>
        )}
        <div className="mt-5 space-y-2 text-[14px]">
          {order.items.map((it) => (
            <div key={it.id} className="flex justify-between gap-4">
              <span className="text-[#52525B]">{it.qty}x {it.name}</span>
              <span className="shrink-0 font-medium text-[#27272A]">{idr(it.qty * it.price)}</span>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-dashed border-[#D4D4D8] pt-3 font-semibold">
            <span className="text-[#3F3F46]">Subtotal</span>
            <span className="text-[#18181B]">{idr(order.total)}</span>
          </div>
        </div>
        <div className="mt-6 flex gap-3">
          {order.done ? (
            <button type="button" onClick={onFinish} className="h-11 flex-1 rounded-[10px] bg-[#5B4AE4] font-medium text-white transition-colors hover:bg-[#4B3AD4]">Selesai</button>
          ) : (
            <>
              <button type="button" onClick={onClose} className="h-11 flex-1 rounded-[10px] border border-[#E4E4E7] font-medium text-[#3F3F46] transition-colors hover:bg-[#FAFAFA]">Batal</button>
              <button type="button" onClick={onConfirm} className="h-11 flex-1 rounded-[10px] bg-[#5B4AE4] font-medium text-white transition-colors hover:bg-[#4B3AD4]">
                {qris ? "Sudah Bayar" : "Konfirmasi"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MeeFood() {
  const [page, setPage] = useState("tiket"); // "tiket" | "menu"
  const [cart, setCart] = useState(initialCart);
  const [activeId, setActiveId] = useState(INITIAL_ACTIVE);
  const [method, setMethod] = useState("qris");
  const [order, setOrder] = useState(null);
  const orderSeq = useRef(1000);

  const items = ALL_MENUS.filter((m) => cart[m.id]).map((m) => ({ ...m, qty: cart[m.id] }));
  const total = items.reduce((sum, it) => sum + it.qty * it.price, 0);

  const select = (id) => {
    setActiveId(id);
    setCart((c) => (c[id] ? c : { ...c, [id]: 1 }));
  };

  const change = (id, delta) =>
    setCart((c) => {
      const next = { ...c, [id]: (c[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });

  const placeOrder = () => {
    const code = `#MF-${TICKET.desk}-${orderSeq.current}`;
    orderSeq.current += 1;
    setOrder({ method, items, total, done: false, code });
  };

  return (
    <div className="min-h-screen w-full bg-white text-[#111113]" style={{ fontFamily: "Outfit, ui-sans-serif, system-ui, sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap');`}</style>
      <main className="mx-auto w-full max-w-[990px] px-4 pb-10 pt-[33px] md:pl-[30px] md:pr-[16px]">
          {page === "tiket" ? (
            <>
              <h1 className="text-[26px] font-semibold leading-[36px] text-[#18181B]">Nikmati Hidangan Favoritmu</h1>
              <p className="mt-1 text-[14px] leading-[20px] text-[#6F6F76]">Pilih tiket aktif di bawah ini untuk melakukan pemesanan makanan dan minuman</p>
              <button
                type="button"
                onClick={() => setPage("menu")}
                className="group mt-[30px] flex h-[98px] w-full max-w-[500px] items-center rounded-[16px] border border-[#E4E4E7] bg-white pl-[18px] pr-[20px] text-left shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#5B4AE4] hover:shadow-[0_10px_26px_rgba(91,74,228,0.14)]"
              >
                <div className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-[14px] bg-[#F5F4FE] text-[#5B4AE4]">
                  <Icon icon="mdi:qrcode" width={38} height={38} />
                </div>
                <span className="ml-[16px] flex h-[62px] flex-1 flex-col justify-between">
                  <span className="text-[16px] font-semibold leading-[22px] text-[#18181B]">{TICKET.title}</span>
                  <span className="w-fit rounded-[9px] bg-[#F0F0F2] px-[11px] py-[4px] text-[13px] font-semibold text-[#3F3F46]">{TICKET.desk}</span>
                </span>
                <span className="flex h-[70px] flex-col items-end justify-between">
                  <span className="rounded-full bg-[#5B4AE4] px-[13px] text-[11px] leading-[22px] font-medium text-white">{TICKET.status}</span>
                  <span className="flex items-center gap-1 text-[13px] text-[#71717A]">
                    {TICKET.date}
                    <Icon icon="mdi:chevron-right" width={18} className="text-[#A1A1AA] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#5B4AE4]" />
                  </span>
                </span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setPage("tiket")}
                className="group inline-flex items-center gap-[10px] text-[26px] font-semibold leading-[36px] text-[#18181B] transition-colors hover:text-[#5B4AE4]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4E4E7] bg-white text-[#3F3F46] transition-all group-hover:border-[#CFCBFA] group-hover:bg-[#F5F4FE] group-hover:text-[#5B4AE4]">
                  <Icon icon="mdi:arrow-left" width={20} />
                </span>
                Pilih Menu
              </button>
              <p className="mt-1 text-[14px] leading-[20px] text-[#6F6F76]">Pilih makanan dan minuman untuk dipesan bersama tiket aktifmu</p>

              {SECTIONS.map((section, i) => (
                <section key={section.title} className={i === 0 ? "mt-[26px]" : "mt-[18px]"}>
                  <h3 className="mb-[8px] text-[17px] font-medium leading-[24px] text-[#27272A]">{section.title}</h3>
                  <div className="grid grid-cols-1 gap-[14px] rounded-[18px] border border-[#E4E4E7] bg-[#FCFCFD] p-[16px] sm:grid-cols-2 md:grid-cols-4">
                    {ALL_MENUS.filter((menu) => menu.kategori === section.kategori).map((menu) => (
                      <MenuCard
                        key={menu.id}
                        menu={menu}
                        qty={cart[menu.id] || 0}
                        active={activeId === menu.id}
                        onSelect={() => select(menu.id)}
                        onChange={(d) => change(menu.id, d)}
                      />
                    ))}
                  </div>
                </section>
              ))}

              <div className="-ml-[3px] mt-[18px] grid grid-cols-1 items-start gap-[18px] pr-[3px] md:grid-cols-2">
                <div>
                  <h3 className="mb-[8px] text-[17px] font-medium leading-[24px] text-[#27272A]">Total</h3>
                  <div className="rounded-[14px] border border-[#E4E4E7] bg-white px-[20px] py-[16px] text-[14px]">
                    <div className="min-h-[42px] space-y-1">
                      {items.length === 0 && <p className="text-[#71717A]">Belum ada pesanan</p>}
                      {items.map((it) => (
                        <div key={it.id} className="flex justify-between gap-4 leading-[21px]">
                          <span className="text-[#52525B]">{it.name}{it.qty > 1 ? ` x${it.qty}` : ""}</span>
                          <span className="shrink-0 font-medium text-[#27272A]">{idr(it.qty * it.price)}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-[12px] flex justify-between border-t border-dashed border-[#D4D4D8] pt-[12px] leading-[22px]">
                      <span className="font-medium text-[#3F3F46]">Subtotal</span>
                      <span className="font-semibold text-[#18181B]">{idr(total)}</span>
                    </div>
                  </div>
                  <div className="mt-[14px] flex justify-end">
                    <button
                      type="button"
                      onClick={placeOrder}
                      disabled={!items.length}
                      className="h-[38px] rounded-[9px] bg-[#5B4AE4] px-5 text-[13px] font-medium text-white shadow-[0_8px_18px_rgba(91,74,228,0.28)] transition-all hover:bg-[#4B3AD4] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
                    >
                      Pesan Sekarang
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="mb-[8px] text-[17px] font-medium leading-[24px] text-[#27272A]">Metode Pembayaran</h3>
                  <div role="radiogroup" className="grid grid-cols-1 gap-[12px] rounded-[14px] border border-[#E4E4E7] bg-[#FCFCFD] p-[14px] sm:grid-cols-2">
                    <PaymentOption selected={method === "qris"} onClick={() => setMethod("qris")}>
                      <span className="flex h-[32px] w-[80px] items-center justify-center rounded-[6px] bg-white shadow-sm ring-1 ring-[#EFEFF1]">
                        <img src={QRIS_LOGO} alt="" className="h-[22px] w-[54px]" />
                      </span>
                      <span>QRIS</span>
                    </PaymentOption>
                    <PaymentOption selected={method === "cash"} onClick={() => setMethod("cash")}>
                      <Icon icon="mdi:cash-register" width={26} className="text-[#52525B]" />
                      <span>Bayar di Kasir</span>
                    </PaymentOption>
                  </div>
                </div>
              </div>
            </>
          )}
      </main>

      {order && (
        <Modal
          order={order}
          onClose={() => setOrder(null)}
          onConfirm={() => setOrder((o) => ({ ...o, done: true }))}
          onFinish={() => {
            setOrder(null);
            setCart({});
            setPage("tiket");
          }}
        />
      )}
    </div>
  );
}