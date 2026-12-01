import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import TiketGagal from "./TiketGagal.jsx";

const tickets = [
  {
    id: "A01-1",
    room: "Individual Desk",
    desk: "A01",
    status: "Aktif",
    date: "01 Desember 2026",
  },
  {
    id: "A01-2",
    room: "Individual Desk",
    desk: "A01",
    status: "Aktif",
    date: "01 Desember 2026",
  },
  {
    id: "A01-3",
    room: "Individual Desk",
    desk: "A01",
    status: "Aktif",
    date: "01 Desember 2026",
  },
  {
    id: "A01-4",
    room: "Individual Desk",
    desk: "A01",
    status: "Aktif",
    date: "01 Desember 2026",
  },
];

function QrCode() {
  return (
    <Icon
      icon="carbon:qr-code"
      aria-hidden="true"
      className="h-full w-full text-black"
    />
  );
}

export default function TiketSaya() {
  const navigate = useNavigate();

  if (tickets.length === 0) {
    return <TiketGagal />;
  }

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Lihat Tiketmu
        </h2>
        <p className="mt-2 text-sm leading-[1.5] text-black/50 font-medium">
          Temukan tiket aktifmu di sini dan gunakan untuk check-in saat tiba di
          meeThink
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {tickets.map((ticket) => (
          <button
            key={ticket.id}
            type="button"
            onClick={() => navigate(`/user/tiket-saya/${ticket.id}`)}
            className="flex min-h-23 w-full cursor-pointer items-stretch rounded-xl border border-black/10 px-5 py-2 text-left"
          >
            <div className="flex w-20 shrink-0 items-center justify-start justify-center">
              <div className="h-15 w-auto">
                <QrCode />
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-center border-black/10">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="m-0 text-[20px] font-semibold leading-[1.3] text-black">
                    {ticket.room}
                  </h3>
                  <p className="mt-1 text-[16px] font-medium leading-[1.4] text-black/40">
                    {ticket.desk}
                  </p>
                </div>

                <span className="shrink-0 rounded-full bg-light-purple px-4 py-1.5 text-[12px] font-semibold leading-none text-white">
                  {ticket.status}
                </span>
              </div>

              <p className="mt-10 font-medium text-right text-[13px] leading-[1.4] text-black/40">
                {ticket.date}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
