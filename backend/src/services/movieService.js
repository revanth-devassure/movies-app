import path from "node:path";
import { all, get, run } from "../db/database.js";
import { AppError } from "../utils/appError.js";

function buildWhere(filters) {
  const clauses = ["m.active = 1"];
  const params = [];

  if (filters.genre) {
    clauses.push("m.genre = ?");
    params.push(filters.genre);
  }

  if (filters.language) {
    clauses.push("m.language = ?");
    params.push(filters.language);
  }

  if (filters.search) {
    clauses.push("(m.title LIKE ? OR m.description LIKE ?)");
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  if (filters.date) {
    clauses.push(`
      EXISTS (
        SELECT 1
        FROM shows s2
        WHERE s2.movie_id = m.id
          AND s2.active = 1
          AND date(s2.datetime) = date(?)
      )
    `);
    params.push(filters.date);
  }

  return { clauses, params };
}

export function listMovies(filters = {}) {
  const { clauses, params } = buildWhere(filters);

  return all(
    `
      SELECT
        m.*,
        COUNT(DISTINCT CASE WHEN s.active = 1 AND datetime(s.datetime) >= datetime('now') THEN s.id END) AS show_count,
        MIN(CASE WHEN s.active = 1 AND datetime(s.datetime) >= datetime('now') THEN s.datetime END) AS next_showtime
      FROM movies m
      LEFT JOIN shows s ON s.movie_id = m.id
      WHERE ${clauses.join(" AND ")}
      GROUP BY m.id
      ORDER BY COALESCE(next_showtime, '9999-12-31T00:00:00.000Z'), m.title
    `,
    params,
  );
}

export function getMovieDetail(movieId) {
  const movie = get("SELECT * FROM movies WHERE id = ? AND active = 1", [movieId]);

  if (!movie) {
    throw new AppError("Movie not found.", 404);
  }

  const shows = all(
    `
      SELECT
        s.id,
        s.datetime,
        s.price,
        t.id AS theatre_id,
        t.name AS theatre_name,
        t.location AS theatre_location,
        t.total_rows,
        t.seats_per_row,
        (
          SELECT COUNT(*)
          FROM seats st
          WHERE st.theatre_id = t.id
        ) AS total_seats,
        (
          SELECT COUNT(*)
          FROM booking_seats bs
          INNER JOIN bookings b ON b.id = bs.booking_id
          WHERE b.show_id = s.id AND b.status = 'CONFIRMED'
        ) AS booked_seats
      FROM shows s
      INNER JOIN theatres t ON t.id = s.theatre_id
      WHERE s.movie_id = ? AND s.active = 1 AND datetime(s.datetime) >= datetime('now')
      ORDER BY s.datetime ASC
    `,
    [movieId],
  ).map((show) => ({
    ...show,
    available_seats: show.total_seats - show.booked_seats,
  }));

  return { ...movie, shows };
}

function resolvePosterPath(file) {
  if (!file) {
    return null;
  }

  return `/uploads/${path.basename(file.path)}`;
}

export function createMovie(payload, file) {
  const poster = resolvePosterPath(file) ?? payload.poster ?? "";
  const result = run(
    `
      INSERT INTO movies (title, description, duration, genre, language, rating, poster)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [
      payload.title,
      payload.description,
      Number(payload.duration),
      payload.genre,
      payload.language,
      Number(payload.rating ?? 0),
      poster,
    ],
  );

  return get("SELECT * FROM movies WHERE id = ?", [result.lastInsertRowid]);
}

export function updateMovie(movieId, payload, file) {
  const existingMovie = get("SELECT * FROM movies WHERE id = ?", [movieId]);

  if (!existingMovie) {
    throw new AppError("Movie not found.", 404);
  }

  const poster = resolvePosterPath(file) ?? payload.poster ?? existingMovie.poster;

  run(
    `
      UPDATE movies
      SET title = ?, description = ?, duration = ?, genre = ?, language = ?, rating = ?, poster = ?
      WHERE id = ?
    `,
    [
      payload.title,
      payload.description,
      Number(payload.duration),
      payload.genre,
      payload.language,
      Number(payload.rating ?? 0),
      poster,
      movieId,
    ],
  );

  return get("SELECT * FROM movies WHERE id = ?", [movieId]);
}

export function deleteMovie(movieId) {
  const existingMovie = get("SELECT id FROM movies WHERE id = ?", [movieId]);

  if (!existingMovie) {
    throw new AppError("Movie not found.", 404);
  }

  run("UPDATE movies SET active = 0 WHERE id = ?", [movieId]);
}
