import tiketGagalImage from "../../../assets/img/tiket-gagal.png";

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
        <img
          src={tiketGagalImage}
          alt=""
          className="h-auto w-56 max-w-full sm:w-64"
        />
        <p className="mt-6 text-base font-semibold text-black">
          Tidak ada tiket aktif
        </p>
        <p className="mt-1 max-w-md text-sm leading-[1.6] font-medium text-black/50">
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
