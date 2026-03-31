import { all, get, run } from "../db/database.js";
import { AppError } from "../utils/appError.js";

function getBookedSeatIds(showId) {
  return all(
    `
      SELECT bs.seat_id
      FROM booking_seats bs
      INNER JOIN bookings b ON b.id = bs.booking_id
      WHERE b.show_id = ? AND b.status = 'CONFIRMED'
    `,
    [showId],
  ).map((row) => row.seat_id);
}

export function listAdminShows() {
  return all(
    `
      SELECT
        s.*,
        m.title AS movie_title,
        t.name AS theatre_name,
        t.location AS theatre_location
      FROM shows s
      INNER JOIN movies m ON m.id = s.movie_id
      INNER JOIN theatres t ON t.id = s.theatre_id
      WHERE s.active = 1
      ORDER BY s.datetime ASC
    `,
  );
}

export function getShowById(showId) {
  const show = get(
    `
      SELECT
        s.*,
        m.title AS movie_title,
        m.poster AS movie_poster,
        t.name AS theatre_name,
        t.location AS theatre_location,
        t.id AS theatre_id
      FROM shows s
      INNER JOIN movies m ON m.id = s.movie_id
      INNER JOIN theatres t ON t.id = s.theatre_id
      WHERE s.id = ? AND s.active = 1
    `,
    [showId],
  );

  if (!show) {
    throw new AppError("Show not found.", 404);
  }

  return show;
}

export function getSeatAvailability(showId) {
  const show = getShowById(showId);
  const seats = all(
    `
      SELECT id, row_label, seat_number
      FROM seats
      WHERE theatre_id = ?
      ORDER BY row_label ASC, seat_number ASC
    `,
    [show.theatre_id],
  );

  const bookedSeatIds = new Set(getBookedSeatIds(showId));

  return {
    show,
    seats: seats.map((seat) => ({
      ...seat,
      status: bookedSeatIds.has(seat.id) ? "BOOKED" : "AVAILABLE",
      label: `${seat.row_label}${seat.seat_number}`,
    })),
  };
}

export function createShow(payload) {
  const movie = get("SELECT id FROM movies WHERE id = ? AND active = 1", [payload.movieId]);
  const theatre = get("SELECT id FROM theatres WHERE id = ?", [payload.theatreId]);

  if (!movie || !theatre) {
    throw new AppError("Movie or theatre selection is invalid.", 400);
  }

  const result = run(
    `
      INSERT INTO shows (movie_id, theatre_id, datetime, price)
      VALUES (?, ?, ?, ?)
    `,
    [
      Number(payload.movieId),
      Number(payload.theatreId),
      new Date(payload.datetime).toISOString(),
      Number(payload.price),
    ],
  );

  return getShowById(result.lastInsertRowid);
}

export function updateShow(showId, payload) {
  const existingShow = get("SELECT id FROM shows WHERE id = ? AND active = 1", [showId]);

  if (!existingShow) {
    throw new AppError("Show not found.", 404);
  }

  run(
    `
      UPDATE shows
      SET movie_id = ?, theatre_id = ?, datetime = ?, price = ?
      WHERE id = ?
    `,
    [
      Number(payload.movieId),
      Number(payload.theatreId),
      new Date(payload.datetime).toISOString(),
      Number(payload.price),
      showId,
    ],
  );

  return getShowById(showId);
}

export function deleteShow(showId) {
  const show = get("SELECT id FROM shows WHERE id = ? AND active = 1", [showId]);

  if (!show) {
    throw new AppError("Show not found.", 404);
  }

  run("UPDATE shows SET active = 0 WHERE id = ?", [showId]);
}
