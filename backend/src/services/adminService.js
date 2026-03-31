import { get } from "../db/database.js";

export function getDashboardStats() {
  return get(
    `
      SELECT
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (
          SELECT COALESCE(SUM(amount), 0)
          FROM payments
          WHERE status = 'SUCCESS'
        ) AS total_revenue,
        (
          SELECT COUNT(*)
          FROM movies
          WHERE active = 1
        ) AS active_movies,
        (
          SELECT COUNT(*)
          FROM shows
          WHERE active = 1
        ) AS scheduled_shows
    `,
  );
}
