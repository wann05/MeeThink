-- Guard insert pesanan_meefood (dipakai trigger pesanan_meefood_guard).
--
-- Kebijakan: pesanan yang dibuat user biasa mensyaratkan tiket yang
-- SUDAH DIBAYAR (transaksi booking berhasil), berstatus check_in atau
-- belum_check_in, dan belum kedaluwarsa (now() < end_at). Pemesanan
-- untuk slot yang belum mulai (now() < start_at) diperbolehkan.
-- Pesanan yang dibuat admin tidak wajib tiket aktif.
--
-- Berlaku untuk database yang sudah terpasang trigger
-- pesanan_meefood_guard; jalankan file ini untuk memperbarui fungsinya:
--   psql "$DATABASE_URL" -f backend/db/trg_pesanan_meefood_guard.sql

CREATE OR REPLACE FUNCTION public.trg_pesanan_meefood_guard()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
  BEGIN
      -- Pesanan yang dibuat admin diasumsikan untuk user yang sudah
      -- berada di ruangan, jadi tidak wajib tiket aktif.
      IF EXISTS (
          SELECT 1 FROM pengguna
          WHERE id = NEW.created_by AND role = 'admin'
      ) THEN
          RETURN NEW;
      END IF;

      IF NOT EXISTS (
          SELECT 1 FROM booking b
          WHERE b.id = NEW.booking_id
            AND b.ticket_status IN ('check_in', 'belum_check_in')
            AND now() < b.end_at
            AND EXISTS (
                SELECT 1 FROM transaksi t
                WHERE t.booking_id = b.id
                  AND t.type = 'booking'
                  AND t.payment_status = 'berhasil'
            )
      ) THEN
          RAISE EXCEPTION 'Tiket belum aktif atau sudah kedaluwarsa';
      END IF;
      RETURN NEW;
  END
  $function$;
