import { useEffect, useState } from "react";
import { bookingApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatCurrency, formatDateTime, resolvePoster } from "../../utils/formatters.js";

export function BookingHistoryPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    bookingApi
      .myBookings(token)
      .then((data) => setBookings(data))
      .catch((requestError) => setError(requestError.message));
  }, [token]);

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  return (
    <section className="stack stack--xl">
      <div>
        <p className="eyebrow">Booking history</p>
        <h1>Your movie reservations</h1>
      </div>

      <div className="grid two-column">
        {bookings.map((booking) => (
          <article className="movie-card" key={booking.id}>
            <img src={resolvePoster(booking.movie_poster)} alt={booking.movie_title} className="movie-card__image" />
            <div className="movie-card__content">
              <h3>{booking.movie_title}</h3>
              <p>{booking.theatre_name} • {booking.theatre_location}</p>
              <p>{formatDateTime(booking.datetime)}</p>
              <p>Seats: {booking.seats.join(", ")}</p>
              <p>Total: {formatCurrency(booking.total_price)}</p>
              <p>Booking ID: {booking.booking_code}</p>
              <div className="eyebrow-row">
                <span className="pill">{booking.status}</span>
                <span className="pill pill--muted">{booking.payment_status}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <h2>No bookings yet</h2>
          <p>Your completed and failed payment attempts will show up here.</p>
        </div>
      ) : null}
    </section>
  );
}
