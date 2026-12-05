import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";


const TICKET = { title: "Individual Desk", status: "Aktif", desk: "A01", date: "01 Desember 2026" };

const FRIES = "data:image/png;base64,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";
const QRIS_LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADYAAAAWCAIAAAAEi/i8AAACwElEQVR4XtWXQUgqURSGT9Jm2mRESqRgEkOgMZghBi3chLtRVxKY5sZVrWotuopw2b4GBNcWbXQz1d4o3UaIU4ETTgMSupCZx3sXhvHOfWO93svev/zvued8956Z4zihqip8b1m+N95PTeoRu91uvV4fDAaayTCM1Wod7zGGEE9OTm5vb1dXVzUmj8czXj78FmVZ3t3d9fv9Y8fSa+gWAcBisdzd3ZXLZQBIpVKyLJ+dnWHEDMNEo9F8Pm9+kkgk8vr6en19DQCJREIQhKurK5MtNE1vbW0RAlSdcrnczc3N3t4eiuN5/vT01LjH5/O9Zw5wHJfNZtH2SqWSy+XMj8SyrB5GE+GNfk/5r9RQo7e3t+12u758KBSqVqvI6fV6kUhEW221WkTQWCxWq9WIS5oKhcLa2hoWg5XWNITodrsB8Ft8fn4GgEAggKV4eHggciiKQvT1EkWx3W5jYZOT+IuBRHD1jb68vOQ4bm5uTpKkVCqFXfBIlN+pUCgYl1iW3djYMPojEAHA4XA4nc4/pvm8RiD6fD70zK2vr1MUdXR0BDD00Hg8nqenJ1mWAcDpdB4cHExPTyOsUCikfxjC4fDMzAxGPBgM9vf3zY8xApH5JS1FNBoFAIqiNMfv9xeLRZZlHx8fBUEolUrn5+c2m81YdXFxcWpqCvP7/T7miKKIbzeOokwmg7ZN6HR4eNjpdJCvn4vJZFJV1Uaj4XK50OrS0lKz2URpPzoX397e0uk0hmQ2F7FQk3Z4vV6e5xHl/f091uJPitDozc3Nl5cXLC9N05iDmh4MBpHvcrl4ns9ms91uFwCOj4/z+fzy8jIKm52dZRhmZ2fHBHdlZYW8SvzNIQpr9L8QsdHkafllUhTl4uJCK9doNIylP4BIURT6upmfn/9bZ1AURZIkLdvCwkI8HseST3y3jwaj/oP/Lj8ApMrupp6zA7gAAAAASUVORK5CYII=";

const makeMenus = (prefix) =>
  Array.from({ length: 8 }, (_, i) => ({
    id: `${prefix}${i + 1}`,
    name: "Kentang Goreng",
    price: 18000,
    image: FRIES,
  }));

const SECTIONS = [
  { title: "Makanan", items: makeMenus("f") },
  { title: "Minuman", items: makeMenus("d") },
];
const ALL_MENUS = SECTIONS.flatMap((s) => s.items);

const INITIAL_CART = { f1: 1, d1: 1 };
const INITIAL_ACTIVE = "f1";

const idr = (v) => `IDR ${v.toLocaleString("en-US")}`;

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
      <div className="pointer-events-none ml-[13px] flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[10px] bg-[#FAFAFA]">
        {menu.image ? (
          <img src={menu.image} alt="" className="h-full w-full rounded-[10px] object-contain" />
        ) : (
          <Icon icon="noto:french-fries" width={42} height={42} />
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
  const [cart, setCart] = useState(INITIAL_CART);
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
                    {section.items.map((menu) => (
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