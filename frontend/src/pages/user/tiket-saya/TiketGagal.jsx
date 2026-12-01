function EmptyTicketIllustration() {
  return (
    <svg
      className="h-36 w-36 sm:h-40 sm:w-40"
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="20"
        y="42"
        width="120"
        height="76"
        rx="12"
        className="fill-black/5 stroke-black/25"
        strokeWidth="2"
      />
      <circle cx="20" cy="80" r="8" className="fill-white stroke-black/25" strokeWidth="2" />
      <circle cx="140" cy="80" r="8" className="fill-white stroke-black/25" strokeWidth="2" />
      <path
        d="M52 46v12M52 74v12M52 102v12"
        className="stroke-black/10"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle cx="100" cy="80" r="18" className="fill-white stroke-black/25" strokeWidth="2" />
      <path
        d="m93 73 14 14m0-14-14 14"
        className="stroke-black/50"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function TiketGagal() {
  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
          Lihat Tiketmu
        </h2>
        <p className="mt-2 text-sm leading-[1.5] font-medium text-black/50">
          Temukan tiket aktifmu di sini dan gunakan untuk check-in saat tiba di
          meeThink
        </p>
      </div>

      <div className="flex flex-col items-center justify-center px-4 py-16 text-center sm:py-24">
        <EmptyTicketIllustration />
        <p className="mt-6 max-w-md text-sm leading-[1.6] font-medium text-black/50">
          Maaf, kamu belum memiliki tiket aktif. Yuk, pesan ruangan dan mulai
          aktivitasmu bersama meeThink!
        </p>
        <button
          type="button"
          className="mt-8 rounded-full border border-black/25 bg-white px-8 py-2.5 text-sm font-bold text-black"
        >
          Reservasi
        </button>
      </div>
    </section>
  );
}
