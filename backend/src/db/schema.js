import { all, exec, get, run } from "./database.js";

export function initSchema() {
  exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('ADMIN', 'USER')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS movies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      duration INTEGER NOT NULL,
      genre TEXT NOT NULL,
      language TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 0,
      poster TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS theatres (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      total_rows INTEGER NOT NULL,
      seats_per_row INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS seats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      theatre_id INTEGER NOT NULL,
      row_label TEXT NOT NULL,
      seat_number INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (theatre_id, row_label, seat_number),
      FOREIGN KEY (theatre_id) REFERENCES theatres(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS shows (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      movie_id INTEGER NOT NULL,
      theatre_id INTEGER NOT NULL,
      datetime TEXT NOT NULL,
      price REAL NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      FOREIGN KEY (theatre_id) REFERENCES theatres(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_code TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL,
      show_id INTEGER NOT NULL,
      total_price REAL NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('CONFIRMED', 'PAYMENT_FAILED', 'CANCELLED')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS booking_seats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      seat_id INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
      FOREIGN KEY (seat_id) REFERENCES seats(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('SUCCESS', 'FAILED')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_shows_movie_date ON shows(movie_id, datetime);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_show ON bookings(show_id);
    CREATE INDEX IF NOT EXISTS idx_booking_seats_booking ON booking_seats(booking_id);
    CREATE INDEX IF NOT EXISTS idx_booking_seats_seat ON booking_seats(seat_id);
  `);
}

export function isDatabaseSeeded() {
  const users = get("SELECT COUNT(*) AS count FROM users");
  return Boolean(users?.count);
}

export function clearDatabase() {
  exec(`
    DELETE FROM payments;
    DELETE FROM booking_seats;
    DELETE FROM bookings;
    DELETE FROM shows;
    DELETE FROM seats;
    DELETE FROM theatres;
    DELETE FROM movies;
    DELETE FROM users;
    DELETE FROM sqlite_sequence;
  `);
}

export function getCounts() {
  const rows = all(`
    SELECT 'users' AS name, COUNT(*) AS count FROM users
    UNION ALL
    SELECT 'movies', COUNT(*) FROM movies
    UNION ALL
    SELECT 'theatres', COUNT(*) FROM theatres
    UNION ALL
    SELECT 'shows', COUNT(*) FROM shows
  `);

  return rows.reduce((accumulator, row) => {
    accumulator[row.name] = row.count;
    return accumulator;
  }, {});
}

export function insertSeatLayout(theatreId, totalRows, seatsPerRow) {
  const insertSeat = "INSERT INTO seats (theatre_id, row_label, seat_number) VALUES (?, ?, ?)";

  for (let rowIndex = 0; rowIndex < totalRows; rowIndex += 1) {
    const rowLabel = String.fromCharCode(65 + rowIndex);
    for (let seatNumber = 1; seatNumber <= seatsPerRow; seatNumber += 1) {
      run(insertSeat, [theatreId, rowLabel, seatNumber]);
    }
  }
}
