import { all, get, run, transaction } from "../db/database.js";
import { AppError } from "../utils/appError.js";
import { generateBookingCode, simulatePayment } from "../utils/booking.js";

function expandPlaceholders(values) {
  return values.map(() => "?").join(", ");
}

function getBookingDetailById(bookingId) {
  const booking = get(
    `
      SELECT
        b.id,
        b.booking_code,
        b.total_price,
        b.status,
        b.created_at,
        p.status AS payment_status,
        m.title AS movie_title,
        m.poster AS movie_poster,
        s.datetime,
        s.price,
        t.name AS theatre_name,
        t.location AS theatre_location,
        u.name AS user_name,
        u.email AS user_email
      FROM bookings b
      INNER JOIN users u ON u.id = b.user_id
      INNER JOIN shows s ON s.id = b.show_id
      INNER JOIN movies m ON m.id = s.movie_id
      INNER JOIN theatres t ON t.id = s.theatre_id
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE b.id = ?
    `,
    [bookingId],
  );

  if (!booking) {
    throw new AppError("Booking not found.", 404);
  }

  const seats = all(
    `
      SELECT st.id, st.row_label, st.seat_number
      FROM booking_seats bs
      INNER JOIN seats st ON st.id = bs.seat_id
      WHERE bs.booking_id = ?
      ORDER BY st.row_label ASC, st.seat_number ASC
    `,
    [bookingId],
  ).map((seat) => ({
    ...seat,
    label: `${seat.row_label}${seat.seat_number}`,
  }));

  return { ...booking, seats };
}

export function createBooking({ userId, showId, seatIds, paymentOutcome }) {
  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    throw new AppError("Select at least one seat to continue.", 400);
  }

  return transaction(() => {
    const show = get(
      `
        SELECT
          s.id,
          s.price,
          s.theatre_id,
          s.datetime,
          m.title AS movie_title,
          t.name AS theatre_name
        FROM shows s
        INNER JOIN movies m ON m.id = s.movie_id
        INNER JOIN theatres t ON t.id = s.theatre_id
        WHERE s.id = ? AND s.active = 1
      `,
      [showId],
    );

    if (!show) {
      throw new AppError("Selected show is no longer available.", 404);
    }

    const placeholders = expandPlaceholders(seatIds);
    const selectedSeats = all(
      `
        SELECT id, row_label, seat_number
        FROM seats
        WHERE theatre_id = ? AND id IN (${placeholders})
        ORDER BY row_label ASC, seat_number ASC
      `,
      [show.theatre_id, ...seatIds],
    );

    if (selectedSeats.length !== seatIds.length) {
      throw new AppError("One or more selected seats are invalid.", 400);
    }

    const conflictingSeats = all(
      `
        SELECT bs.seat_id
        FROM booking_seats bs
        INNER JOIN bookings b ON b.id = bs.booking_id
        WHERE b.show_id = ?
          AND b.status = 'CONFIRMED'
          AND bs.seat_id IN (${placeholders})
      `,
      [showId, ...seatIds],
    );

    if (conflictingSeats.length > 0) {
      throw new AppError("Some seats were just booked by another user. Please refresh and try again.", 409);
    }

    const paymentStatus = simulatePayment(paymentOutcome);
    const bookingStatus = paymentStatus === "SUCCESS" ? "CONFIRMED" : "PAYMENT_FAILED";
    const totalPrice = Number((show.price * seatIds.length).toFixed(2));
    const bookingResult = run(
      `
        INSERT INTO bookings (booking_code, user_id, show_id, total_price, status)
        VALUES (?, ?, ?, ?, ?)
      `,
      [generateBookingCode(), userId, showId, totalPrice, bookingStatus],
    );

    seatIds.forEach((seatId) => {
      run(
        "INSERT INTO booking_seats (booking_id, seat_id) VALUES (?, ?)",
        [bookingResult.lastInsertRowid, seatId],
      );
    });

    run(
      "INSERT INTO payments (booking_id, amount, status) VALUES (?, ?, ?)",
      [bookingResult.lastInsertRowid, totalPrice, paymentStatus],
    );

    return getBookingDetailById(bookingResult.lastInsertRowid);
  });
}

export function listUserBookings(userId) {
  const bookings = all(
    `
      SELECT
        b.id,
        b.booking_code,
        b.total_price,
        b.status,
        b.created_at,
        p.status AS payment_status,
        m.title AS movie_title,
        m.poster AS movie_poster,
        s.datetime,
        t.name AS theatre_name,
        t.location AS theatre_location
      FROM bookings b
      INNER JOIN shows s ON s.id = b.show_id
      INNER JOIN movies m ON m.id = s.movie_id
      INNER JOIN theatres t ON t.id = s.theatre_id
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `,
    [userId],
  );

  return bookings.map((booking) => ({
    ...booking,
    seats: all(
      `
        SELECT st.row_label, st.seat_number
        FROM booking_seats bs
        INNER JOIN seats st ON st.id = bs.seat_id
        WHERE bs.booking_id = ?
        ORDER BY st.row_label ASC, st.seat_number ASC
      `,
      [booking.id],
    ).map((seat) => `${seat.row_label}${seat.seat_number}`),
  }));
}

export function listAdminBookings(filters = {}) {
  const clauses = ["1 = 1"];
  const params = [];

  if (filters.movieId) {
    clauses.push("m.id = ?");
    params.push(Number(filters.movieId));
  }

  if (filters.date) {
    clauses.push("date(s.datetime) = date(?)");
    params.push(filters.date);
  }

  if (filters.user) {
    clauses.push("(u.name LIKE ? OR u.email LIKE ?)");
    params.push(`%${filters.user}%`, `%${filters.user}%`);
  }

  return all(
    `
      SELECT
        b.id,
        b.booking_code,
        b.total_price,
        b.status,
        b.created_at,
        p.status AS payment_status,
        m.title AS movie_title,
        s.datetime,
        t.name AS theatre_name,
        u.name AS user_name,
        u.email AS user_email
      FROM bookings b
      INNER JOIN users u ON u.id = b.user_id
      INNER JOIN shows s ON s.id = b.show_id
      INNER JOIN movies m ON m.id = s.movie_id
      INNER JOIN theatres t ON t.id = s.theatre_id
      LEFT JOIN payments p ON p.booking_id = b.id
      WHERE ${clauses.join(" AND ")}
      ORDER BY b.created_at DESC
    `,
    params,
  );
}

export function cancelBooking(bookingId) {
  const booking = get("SELECT id, status FROM bookings WHERE id = ?", [bookingId]);

  if (!booking) {
    throw new AppError("Booking not found.", 404);
  }

  if (booking.status === "CANCELLED") {
    return getBookingDetailById(bookingId);
  }

  run("UPDATE bookings SET status = 'CANCELLED' WHERE id = ?", [bookingId]);
  return getBookingDetailById(bookingId);
}
