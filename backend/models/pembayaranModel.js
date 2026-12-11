import pool from "../config/database.js";

export const getTotalPenggunaAktif = async (client = pool) => {
  const { rows } = await client.query(
    "SELECT count(*)::int AS count FROM pengguna WHERE deleted_at IS NULL",
  );
  return rows[0].count;
};

export const getTotalRuanganAktif = async (client = pool) => {
  const { rows } = await client.query(
    "SELECT count(*)::int AS count FROM ruangan WHERE deleted_at IS NULL",
  );
  return rows[0].count;
};

export const findPenggunaPaymentById = async (id, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, name, email, phone
     FROM pengguna
     WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return rows[0];
};

export const findRuanganForBooking = async (id, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, name, price_per_hour, status, jenis_id
     FROM ruangan
     WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  );
  return rows[0];
};

export const findMetodeByName = async (name, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, name, type, is_active
     FROM metode_pembayaran
     WHERE name = $1`,
    [name],
  );
  return rows[0];
};

export const findMetodeAktifByNames = async (names, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, name, type, is_active
     FROM metode_pembayaran
     WHERE name = ANY($1)`,
    [names],
  );
  return rows;
};

export const findBookingById = async (id, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, booking_code, user_id, ruangan_id, nomor_unit,
            start_at, end_at, ticket_status, qr_token, issued_at, created_at
     FROM booking
     WHERE id = $1`,
    [id],
  );
  return rows[0];
};

const TRANSAKSI_ADMIN_SELECT = `
  SELECT t.id, t.transaction_code, t.user_id, t.type, t.booking_id,
         t.meefood_order_id, t.amount, t.payment_status, t.expires_at,
         t.paid_at, t.payment_type, t.payment_channel,
         t.midtrans_order_id, t.midtrans_transaction_id, t.created_at,
         t.payment_payload, t.qris_payload,
         p.name AS user_name, p.email AS user_email,
         mp.name AS metode_name, mp.type AS metode_type,
         b.booking_code, b.ruangan_id, b.nomor_unit,
         b.start_at AS booking_start_at, b.end_at AS booking_end_at,
         b.ticket_status AS booking_ticket_status,
         r.name AS room_name, j.jenis AS jenis_name,
         k.name AS category_name,
         pm.order_code AS meefood_order_code,
         pm.customer_name AS meefood_customer_name,
         pm.meja AS meefood_meja,
         pm.booking_id AS meefood_booking_id,
         pm.unit_id AS meefood_unit_id,
         mb.nomor_unit AS meefood_unit_code,
         COALESCE((
           SELECT json_agg(
             jsonb_build_object(
               'nama', m.name,
               'jumlah', ipm.qty,
               'harga', ipm.price_snapshot
             )
             ORDER BY ipm.menu_item_id
           )
           FROM item_pesanan_meefood ipm
           JOIN menu m ON m.id = ipm.menu_item_id
           WHERE ipm.order_id = pm.id
         ), '[]'::json) AS meefood_items
  FROM transaksi t
  JOIN pengguna p ON p.id = t.user_id
  LEFT JOIN metode_pembayaran mp ON mp.id = t.payment_method_id
  LEFT JOIN booking b ON b.id = t.booking_id
  LEFT JOIN ruangan r ON r.id = b.ruangan_id
  LEFT JOIN jenis j ON j.id = r.jenis_id
  LEFT JOIN kategori k ON k.id = r.category_id
  LEFT JOIN pesanan_meefood pm ON pm.id = t.meefood_order_id
  LEFT JOIN booking mb ON mb.id = pm.booking_id
`;

export const findAllTransaksiForAdmin = async (client = pool) => {
  const { rows } = await client.query(
    `${TRANSAKSI_ADMIN_SELECT} ORDER BY t.created_at DESC, t.id DESC`,
  );
  return rows;
};

export const findMeefoodTransaksiForAdmin = async (client = pool) => {
  const { rows } = await client.query(
    `${TRANSAKSI_ADMIN_SELECT} WHERE t.type = 'meefood' ORDER BY t.created_at DESC, t.id DESC`,
  );
  return rows;
};

export const findMeefoodTransaksiByUserId = async (userId, client = pool) => {
  const { rows } = await client.query(
    `${TRANSAKSI_ADMIN_SELECT} WHERE t.user_id = $1 AND t.type = 'meefood' ORDER BY t.created_at DESC, t.id DESC`,
    [userId],
  );
  return rows;
};

export const findTransaksiByUserId = async (userId, client = pool) => {
  const { rows } = await client.query(
    `${TRANSAKSI_ADMIN_SELECT} WHERE t.user_id = $1 ORDER BY t.created_at DESC, t.id DESC`,
    [userId],
  );
  return rows;
};

export const findMenusByIds = async (ids, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, name, price, status
     FROM menu
     WHERE id = ANY($1::bigint[]) AND deleted_at IS NULL`,
    [ids],
  );
  return rows;
};

export const findActiveCheckedInBookingByNomorUnit = async (nomorUnit, client = pool) => {
  const { rows } = await client.query(
    `SELECT b.id, b.booking_code, b.user_id, b.ruangan_id, b.nomor_unit,
            b.start_at, b.end_at, b.ticket_status
     FROM booking b
     JOIN transaksi t ON t.booking_id = b.id
     WHERE b.nomor_unit = $1
       AND b.ticket_status = 'check_in'
       AND t.payment_status = 'berhasil'
       AND now() >= b.start_at
       AND now() < b.end_at
     ORDER BY b.start_at DESC
     LIMIT 1`,
    [nomorUnit],
  );
  return rows[0];
};

export const createPesananMeefood = async (data, client = pool) => {
  const { rows } = await client.query(
    `INSERT INTO pesanan_meefood
       (order_code, booking_id, unit_id, meja, customer_name, created_by)
     VALUES ($1, $2, NULL, $3, $4, $5)
     RETURNING id, order_code, booking_id, meja, customer_name, created_by, created_at`,
    [data.orderCode, data.bookingId || null, data.meja, data.customerName, data.createdBy],
  );
  return rows[0];
};

export const createItemPesananMeefood = async (data, client = pool) => {
  await client.query(
    `INSERT INTO item_pesanan_meefood
       (order_id, menu_item_id, qty, price_snapshot)
     VALUES ($1, $2, $3, $4)`,
    [data.orderId, data.menuItemId, data.qty, data.priceSnapshot],
  );
};

export const createTransaksiMeefood = async (data, client = pool) => {
  const { rows } = await client.query(
    `INSERT INTO transaksi (
       transaction_code, user_id, type, booking_id, meefood_order_id,
       payment_method_id, amount, payment_status, expires_at,
       midtrans_order_id, payment_type, payment_channel, payment_payload, qris_payload
     ) VALUES (
       $1, $2, 'meefood', NULL, $3, $4, $5, 'menunggu_pembayaran', $6, $7, $8, $9, $10, $11
     )
     RETURNING *`,
    [
      data.transactionCode,
      data.userId,
      data.meefoodOrderId,
      data.paymentMethodId,
      data.amount,
      data.expiresAt,
      data.midtransOrderId,
      data.paymentType,
      data.paymentChannel,
      data.paymentPayload ? JSON.stringify(data.paymentPayload) : null,
      data.qrisPayload || null,
    ],
  );
  return rows[0];
};

export const findTransaksiByMeefoodOrderId = async (orderId, client = pool) => {
  const { rows } = await client.query(
    `SELECT t.*, pm.order_code, pm.customer_name, pm.meja
     FROM transaksi t
     JOIN pesanan_meefood pm ON pm.id = t.meefood_order_id
     WHERE t.meefood_order_id = $1`,
    [orderId],
  );
  return rows[0];
};

export const confirmTransaksiTunai = async (id, adminId, client = pool) => {
  const { rows } = await client.query(
    `UPDATE transaksi
     SET payment_status = 'berhasil',
         paid_at = COALESCE(paid_at, now()),
         confirmed_by = $2,
         updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [id, adminId],
  );
  return rows[0];
};

export const findBookingsByUserId = async (userId, client = pool) => {
  const { rows } = await client.query(
    `SELECT b.id, b.booking_code, b.ruangan_id, b.nomor_unit,
            b.start_at, b.end_at, b.ticket_status, b.qr_token,
            b.issued_at, b.created_at,
            r.name AS room_name, j.jenis AS jenis_name,
            t.payment_status, t.payment_channel, t.payment_type,
            t.amount, t.midtrans_order_id, t.transaction_code, t.expires_at
     FROM booking b
     LEFT JOIN ruangan r ON r.id = b.ruangan_id
     LEFT JOIN jenis j ON j.id = r.jenis_id
     LEFT JOIN transaksi t ON t.booking_id = b.id
     WHERE b.user_id = $1
     ORDER BY b.start_at DESC, b.id DESC`,
    [userId],
  );
  return rows;
};

export const findBookingByIdForUpdate = async (id, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, booking_code, user_id, ruangan_id, nomor_unit,
            start_at, end_at, ticket_status, qr_token, issued_at,
            checked_in_at, checked_in_by, checkin_via, created_at
     FROM booking
     WHERE id = $1
     FOR UPDATE`,
    [id],
  );
  return rows[0];
};

export const findBookingByQrToken = async (qrToken, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, booking_code, user_id, ruangan_id, nomor_unit,
            start_at, end_at, ticket_status, qr_token, issued_at,
            checked_in_at, checked_in_by, checkin_via, created_at
     FROM booking
     WHERE qr_token = $1
     FOR UPDATE`,
    [qrToken],
  );
  return rows[0];
};

const ADMIN_BOOKING_SELECT = `
  SELECT b.id, b.booking_code, b.user_id, b.ruangan_id, b.nomor_unit,
         b.start_at, b.end_at, b.ticket_status, b.qr_token,
         b.issued_at, b.checked_in_at, b.checked_in_by, b.checkin_via,
         b.created_at,
         p.name AS user_name, p.email AS user_email,
         r.name AS room_name, j.jenis AS jenis_name, k.name AS category_name,
         t.amount, t.payment_status, t.payment_channel, t.payment_type,
         t.midtrans_order_id, t.transaction_code
  FROM booking b
  JOIN pengguna p ON p.id = b.user_id
  LEFT JOIN ruangan r ON r.id = b.ruangan_id
  LEFT JOIN jenis j ON j.id = r.jenis_id
  LEFT JOIN kategori k ON k.id = r.category_id
  LEFT JOIN transaksi t ON t.booking_id = b.id
`;

export const findAllBookingsForAdmin = async (client = pool) => {
  const { rows } = await client.query(
    `${ADMIN_BOOKING_SELECT} ORDER BY b.start_at DESC, b.id DESC`,
  );
  return rows;
};

export const findAdminBookingById = async (id, client = pool) => {
  const { rows } = await client.query(
    `${ADMIN_BOOKING_SELECT} WHERE b.id = $1`,
    [id],
  );
  return rows[0];
};

export const updateBookingCheckIn = async (data, client = pool) => {
  const { rows } = await client.query(
    `UPDATE booking
     SET ticket_status = 'check_in',
         checked_in_at = $2,
         checked_in_by = $3,
         checkin_via = $4
     WHERE id = $1
     RETURNING id, ticket_status, checked_in_at, checked_in_by, checkin_via`,
    [data.bookingId, data.checkedInAt, data.checkedInBy, data.checkinVia],
  );
  return rows[0];
};

export const findPendingBookingDuplicate = async (data, client = pool) => {
  const { rows } = await client.query(
    `SELECT id, booking_code, user_id, ruangan_id, nomor_unit,
            start_at, end_at, ticket_status, qr_token, issued_at, created_at
     FROM booking
     WHERE user_id = $1
       AND ruangan_id = $2
       AND nomor_unit = $3
       AND start_at = $4
       AND end_at = $5
       AND ticket_status = 'pending'
     ORDER BY id DESC
     LIMIT 1`,
    [data.userId, data.ruanganId, data.nomorUnit, data.startAt, data.endAt],
  );
  return rows[0];
};

export const hasSuccessfulConflictingBooking = async (
  { ruanganId, nomorUnit, startAt, endAt, excludeBookingId = null },
  client = pool,
) => {
  const { rows } = await client.query(
    `SELECT EXISTS (
       SELECT 1
       FROM booking b
       JOIN transaksi t ON t.booking_id = b.id
       WHERE b.ruangan_id = $1
         AND b.nomor_unit = $2
         AND b.start_at < $4::timestamptz
         AND b.end_at > $3::timestamptz
         AND t.payment_status = 'berhasil'
         AND ($5::bigint IS NULL OR b.id <> $5)
     ) AS exists`,
    [ruanganId, nomorUnit, startAt, endAt, excludeBookingId],
  );
  return Boolean(rows[0]?.exists);
};

export const getOccupiedUnitCodes = async (
  ruanganId,
  startAt,
  endAt,
  client = pool,
) => {
  const { rows } = await client.query(
    `SELECT DISTINCT b.nomor_unit
     FROM booking b
     JOIN transaksi t ON t.booking_id = b.id
     WHERE b.ruangan_id = $1
       AND b.nomor_unit IS NOT NULL
       AND b.start_at < $3::timestamptz
       AND b.end_at > $2::timestamptz
       AND t.payment_status = 'berhasil'
     ORDER BY b.nomor_unit`,
    [ruanganId, startAt, endAt],
  );
  return rows.map((row) => row.nomor_unit);
};

export const createBooking = async (data, client = pool) => {
  const { rows } = await client.query(
    `INSERT INTO booking
       (booking_code, user_id, ruangan_id, nomor_unit, start_at, end_at, ticket_status)
     VALUES ($1, $2, $3, $4, $5, $6, 'pending')
     RETURNING id, booking_code, user_id, ruangan_id, nomor_unit,
               start_at, end_at, ticket_status, qr_token, issued_at, created_at`,
    [
      data.bookingCode,
      data.userId,
      data.ruanganId,
      data.nomorUnit,
      data.startAt,
      data.endAt,
    ],
  );
  return rows[0];
};

export const createTransaksi = async (data, client = pool) => {
  const { rows } = await client.query(
    `INSERT INTO transaksi (
       transaction_code, user_id, type, booking_id, payment_method_id,
       amount, payment_status, expires_at, midtrans_order_id,
       payment_type, payment_channel, payment_payload, qris_payload
     ) VALUES (
       $1, $2, 'booking', $3, $4, $5, 'menunggu_pembayaran', $6, $7, $8, $9, $10, $11
     )
     RETURNING *`,
    [
      data.transactionCode,
      data.userId,
      data.bookingId,
      data.paymentMethodId,
      data.amount,
      data.expiresAt,
      data.midtransOrderId,
      data.paymentType,
      data.paymentChannel,
      data.paymentPayload ? JSON.stringify(data.paymentPayload) : null,
      data.qrisPayload || null,
    ],
  );
  return rows[0];
};

export const findTransaksiByBookingId = async (bookingId, client = pool) => {
  const { rows } = await client.query(
    `SELECT t.*, b.booking_code, b.user_id AS booking_user_id,
            b.ruangan_id, b.nomor_unit, b.start_at, b.end_at, b.ticket_status
     FROM transaksi t
     JOIN booking b ON b.id = t.booking_id
     WHERE t.booking_id = $1`,
    [bookingId],
  );
  return rows[0];
};

export const findTransaksiByMidtransOrderId = async (
  midtransOrderId,
  client = pool,
) => {
  const { rows } = await client.query(
    `SELECT t.*, b.booking_code, b.user_id AS booking_user_id,
            b.ruangan_id, b.nomor_unit, b.start_at, b.end_at, b.ticket_status
     FROM transaksi t
     LEFT JOIN booking b ON b.id = t.booking_id
     WHERE t.midtrans_order_id = $1`,
    [midtransOrderId],
  );
  return rows[0];
};

export const updateTransaksiCharge = async (id, data, client = pool) => {
  const { rows } = await client.query(
    `UPDATE transaksi
     SET payment_method_id = $2,
         amount = $3,
         payment_status = 'menunggu_pembayaran',
         expires_at = $4,
         paid_at = NULL,
         midtrans_order_id = $5,
         midtrans_transaction_id = $6,
         payment_type = $7,
         payment_channel = $8,
         payment_payload = $9,
         qris_payload = $10,
         updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [
      id,
      data.paymentMethodId,
      data.amount,
      data.expiresAt,
      data.midtransOrderId,
      data.midtransTransactionId || null,
      data.paymentType,
      data.paymentChannel,
      data.paymentPayload ? JSON.stringify(data.paymentPayload) : null,
      data.qrisPayload || null,
    ],
  );
  return rows[0];
};

export const updateTransaksiAfterChargeFailure = async (
  id,
  notificationPayload,
  client = pool,
) => {
  const { rows } = await client.query(
    `UPDATE transaksi
     SET notification_payload = $2,
         updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [id, notificationPayload ? JSON.stringify(notificationPayload) : null],
  );
  return rows[0];
};

export const updateTransaksiStatus = async (id, data, client = pool) => {
  const { rows } = await client.query(
    `UPDATE transaksi
     SET payment_status = $2::payment_status,
         paid_at = CASE
           WHEN $2::payment_status = 'berhasil'::payment_status THEN COALESCE(paid_at, now())
           ELSE paid_at
         END,
         midtrans_transaction_id = COALESCE($3, midtrans_transaction_id),
         payment_type = COALESCE($4, payment_type),
         notification_payload = $5,
         updated_at = now()
     WHERE id = $1
     RETURNING *`,
    [
      id,
      data.paymentStatus,
      data.midtransTransactionId || null,
      data.paymentType || null,
      data.notificationPayload ? JSON.stringify(data.notificationPayload) : null,
    ],
  );
  return rows[0];
};

export const setBookingTicketStatus = async (
  bookingId,
  ticketStatus,
  client = pool,
) => {
  await client.query(
    `UPDATE booking
     SET ticket_status = $2
     WHERE id = $1`,
    [bookingId, ticketStatus],
  );
};

export const hapusBookingTransaksi = async (bookingId, client = pool) => {
  await client.query("DELETE FROM transaksi WHERE booking_id = $1", [bookingId]);
  await client.query("DELETE FROM booking WHERE id = $1", [bookingId]);
};
