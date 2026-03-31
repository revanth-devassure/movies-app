import bcrypt from "bcryptjs";
import { all, run, transaction } from "./database.js";
import {
  clearDatabase,
  getCounts,
  initSchema,
  insertSeatLayout,
} from "./schema.js";
import { generateBookingCode } from "../utils/booking.js";

function futureIso(daysAhead, hour, minute = 0) {
  const value = new Date();
  value.setDate(value.getDate() + daysAhead);
  value.setHours(hour, minute, 0, 0);
  return value.toISOString();
}

export async function seedDatabase() {
  initSchema();

  transaction(() => {
    clearDatabase();
  });

  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  transaction(() => {
    const admin = run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ["Admin User", "admin@movies.local", adminPassword, "ADMIN"],
    );

    const user = run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ["Maya Customer", "user@movies.local", userPassword, "USER"],
    );

    const movies = [
      {
        title: "Solar Drift",
        description:
          "A rescue pilot discovers a hidden signal while transporting civilians through collapsing star corridors.",
        duration: 128,
        genre: "Sci-Fi",
        language: "English",
        rating: 8.6,
        poster:
          "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Monsoon Letters",
        description:
          "A journalist returns home during the rains and pieces together a family secret through unsent letters.",
        duration: 112,
        genre: "Drama",
        language: "Hindi",
        rating: 8.1,
        poster:
          "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Velvet Case",
        description:
          "A meticulous detective and a washed-up illusionist team up to solve a string of theatre heists.",
        duration: 118,
        genre: "Thriller",
        language: "English",
        rating: 7.8,
        poster:
          "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=800&q=80",
      },
      {
        title: "Rhythm Street",
        description:
          "An underdog dance crew fights to save their neighborhood stage from a luxury redevelopment project.",
        duration: 135,
        genre: "Musical",
        language: "Telugu",
        rating: 8.4,
        poster:
          "https://images.unsplash.com/photo-1505685296765-3a2736de412f?auto=format&fit=crop&w=800&q=80",
      },
    ].map((movie) =>
      run(
        "INSERT INTO movies (title, description, duration, genre, language, rating, poster) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          movie.title,
          movie.description,
          movie.duration,
          movie.genre,
          movie.language,
          movie.rating,
          movie.poster,
        ],
      ),
    );

    const theatres = [
      {
        name: "Aurora Cinemas",
        location: "Bengaluru Central",
        totalRows: 6,
        seatsPerRow: 10,
      },
      {
        name: "Harbor Screens",
        location: "Hyderabad West",
        totalRows: 5,
        seatsPerRow: 12,
      },
    ].map((theatre) =>
      run(
        "INSERT INTO theatres (name, location, total_rows, seats_per_row) VALUES (?, ?, ?, ?)",
        [theatre.name, theatre.location, theatre.totalRows, theatre.seatsPerRow],
      ),
    );

    insertSeatLayout(theatres[0].lastInsertRowid, 6, 10);
    insertSeatLayout(theatres[1].lastInsertRowid, 5, 12);

    const shows = [
      [movies[0].lastInsertRowid, theatres[0].lastInsertRowid, futureIso(1, 18, 0), 320],
      [movies[0].lastInsertRowid, theatres[1].lastInsertRowid, futureIso(2, 20, 15), 340],
      [movies[1].lastInsertRowid, theatres[0].lastInsertRowid, futureIso(1, 15, 30), 260],
      [movies[1].lastInsertRowid, theatres[1].lastInsertRowid, futureIso(3, 19, 0), 280],
      [movies[2].lastInsertRowid, theatres[0].lastInsertRowid, futureIso(2, 21, 0), 300],
      [movies[3].lastInsertRowid, theatres[1].lastInsertRowid, futureIso(4, 17, 45), 350],
    ].map((show) =>
      run(
        "INSERT INTO shows (movie_id, theatre_id, datetime, price) VALUES (?, ?, ?, ?)",
        show,
      ),
    );

    const demoSeats = all(
      `
        SELECT id
        FROM seats
        WHERE theatre_id = ?
        ORDER BY row_label ASC, seat_number ASC
        LIMIT 2
      `,
      [theatres[0].lastInsertRowid],
    );

    const booking = run(
      "INSERT INTO bookings (booking_code, user_id, show_id, total_price, status) VALUES (?, ?, ?, ?, ?)",
      [generateBookingCode(), user.lastInsertRowid, shows[0].lastInsertRowid, 640, "CONFIRMED"],
    );

    demoSeats.forEach((seat) => {
      run(
        "INSERT INTO booking_seats (booking_id, seat_id) VALUES (?, ?)",
        [booking.lastInsertRowid, seat.id],
      );
    });

    run(
      "INSERT INTO payments (booking_id, amount, status) VALUES (?, ?, ?)",
      [booking.lastInsertRowid, 640, "SUCCESS"],
    );

    console.log("Seeded database:", {
      counts: getCounts(),
      credentials: {
        admin: "admin@movies.local / Admin@123",
        user: "user@movies.local / User@123",
      },
    });
    console.log("Admin user id:", admin.lastInsertRowid);
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch((error) => {
    console.error("Failed to seed database", error);
    process.exitCode = 1;
  });
}
