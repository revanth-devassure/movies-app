import { all, get, run, transaction } from "../db/database.js";
import { insertSeatLayout } from "../db/schema.js";
import { AppError } from "../utils/appError.js";

export function listTheatres() {
  return all(
    `
      SELECT
        t.*,
        COUNT(s.id) AS total_shows
      FROM theatres t
      LEFT JOIN shows s ON s.theatre_id = t.id AND s.active = 1
      GROUP BY t.id
      ORDER BY t.name ASC
    `,
  );
}

export function createTheatre(payload) {
  const totalRows = Number(payload.totalRows);
  const seatsPerRow = Number(payload.seatsPerRow);

  if (!Number.isInteger(totalRows) || !Number.isInteger(seatsPerRow) || totalRows < 1 || seatsPerRow < 1) {
    throw new AppError("Total rows and seats per row must be positive integers.", 400);
  }

  return transaction(() => {
    const theatre = run(
      `
        INSERT INTO theatres (name, location, total_rows, seats_per_row)
        VALUES (?, ?, ?, ?)
      `,
      [payload.name, payload.location, totalRows, seatsPerRow],
    );

    insertSeatLayout(theatre.lastInsertRowid, totalRows, seatsPerRow);

    return get("SELECT * FROM theatres WHERE id = ?", [theatre.lastInsertRowid]);
  });
}
