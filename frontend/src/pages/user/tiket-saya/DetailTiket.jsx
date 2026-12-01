import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-[14px] leading-[1.5]">
      <span className="shrink-0 font-medium text-black/50">{label}</span>
      <span className="text-right font-semibold break-words text-black">
        {value}
      </span>
    </div>
  );
}

function InfoCard({ title, children }) {
  return (
    <section>
      <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
        {title}
      </h3>
      <div className="space-y-3 rounded-xl border border-black/10 bg-white p-5">
        {children}
      </div>
    </section>
  );
}

export default function DetailTiket() {
  const navigate = useNavigate();

  return (
    <section className="w-full font-sans text-black">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate(-1)}
            className="shrink-0 cursor-pointer text-black"
          >
            <Icon icon="bx:left-arrow-alt" className="h-6 w-6" />
          </button>
          <h2 className="m-0 text-2xl font-bold leading-[1.2] tracking-tight text-black">
            Detail Tiket
          </h2>
        </div>
        <p className="text-sm leading-[1.5] font-medium text-black/50">
          Temukan tiket aktifmu di sini dan gunakan untuk check-in saat tiba di
          meeThink
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 lg:gap-6">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <InfoCard title="Informasi Tiket">
            <InfoRow label="ID Order" value="202601120403454" />
            <InfoRow label="Kode Booking" value="MT-20261130-001" />
            <InfoRow label="Status Tiket" value="Aktif" />
            <InfoRow label="Tanggal Booking" value="5 Desember 2026" />
            <InfoRow
              label="Waktu Mulai dan Selesai"
              value="09.00 - 12.00 WIB"
            />
            <InfoRow label="Durasi Penggunaan" value="3 Jam" />
            <InfoRow
              label="Tanggal Penerbitan Tiket"
              value="30 November 2026"
            />
          </InfoCard>

          <InfoCard title="Informasi Ruangan">
            <InfoRow label="Jenis Ruangan" value="Individual Desk" />
            <InfoRow label="Nomor Meja" value="A01" />
            <InfoRow label="Harga per jam" value="IDR 5,000" />
            <InfoRow label="Kapasitas" value="1 Orang" />
          </InfoCard>

          <InfoCard title="Layanan Tambahan">
            <p className="m-0 text-[14px] leading-[1.5] font-medium text-black/50">
              Tidak ada layanan tambahan
            </p>
          </InfoCard>

          <InfoCard title="Pembayaran">
            <InfoRow label="Subtotal" value="IDR 5,000" />
            <InfoRow label="Metode Pembayaran" value="QRIS" />
          </InfoCard>
        </div>

        <section className="min-w-0">
          <h3 className="m-0 mb-3 text-[16px] font-semibold leading-[1.3] text-black">
            Kode QR
          </h3>
          <div className="rounded-xl border border-black/10 bg-white p-6 mb-5">
            <div className="mx-auto h-48 w-48 sm:h-56 sm:w-56">
              <Icon
                icon="carbon:qr-code"
                aria-hidden="true"
                className="h-full w-full text-black"
              />
            </div>
          </div>
          <p className="text-xs leading-[1.5] font-medium text-black/50">
            Tunjukkan QR Code ini kepada kasir saat melakukan check-in untuk
            memverifikasi tiketmu
          </p>
        </section>
      </div>
    </section>
  );
}
