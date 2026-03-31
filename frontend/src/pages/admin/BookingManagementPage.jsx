import { useEffect, useState } from "react";
import { bookingApi, movieApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatCurrency, formatDateTime } from "../../utils/formatters.js";

const initialFilters = {
  movieId: "",
  date: "",
  user: "",
};

export function BookingManagementPage() {
  const { token } = useAuth();
  const [filters, setFilters] = useState(initialFilters);
  const [movies, setMovies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const loadBookings = async (nextFilters = filters) => {
    try {
      const data = await bookingApi.adminList(token, nextFilters);
      setBookings(data);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  useEffect(() => {
    movieApi.list().then((data) => setMovies(data)).catch(() => {});
    loadBookings(initialFilters);
  }, [token]);

  async function handleCancel(bookingId) {
    try {
      await bookingApi.cancel(token, bookingId);
      await loadBookings();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handleApplyFilters(event) {
    event.preventDefault();
    setError("");
    await loadBookings(filters);
  }

  return (
    <section className="stack stack--xl">
      <form className="filter-bar" onSubmit={handleApplyFilters}>
        <select value={filters.movieId} onChange={(event) => setFilters((current) => ({ ...current, movieId: event.target.value }))}>
          <option value="">All movies</option>
          {movies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.title}
            </option>
          ))}
        </select>
        <input type="date" value={filters.date} onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))} />
        <input placeholder="Search by user or email" value={filters.user} onChange={(event) => setFilters((current) => ({ ...current, user: event.target.value }))} />
        <button className="button button--primary" type="submit">
          Apply
        </button>
      </form>

      {error && <p className="error-text">{error}</p>}

      <div className="stack">
        {bookings.map((booking) => (
          <article className="panel" key={booking.id}>
            <h3>{booking.movie_title}</h3>
            <p>{booking.user_name} • {booking.user_email}</p>
            <p>{booking.theatre_name}</p>
            <p>{formatDateTime(booking.datetime)}</p>
            <p>{formatCurrency(booking.total_price)}</p>
            <div className="eyebrow-row">
              <span className="pill">{booking.status}</span>
              <span className="pill pill--muted">{booking.payment_status}</span>
            </div>
            {booking.status !== "CANCELLED" ? (
              <button type="button" className="button button--danger" onClick={() => handleCancel(booking.id)}>
                Cancel booking
              </button>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
