import { useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { bookingApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatCurrency, formatDateTime } from "../../utils/formatters.js";

export function BookingSummaryPage() {
  const { state } = useLocation();
  const { token } = useAuth();
  const [paymentOutcome, setPaymentOutcome] = useState("success");
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const show = state?.show;
  const seats = state?.seats ?? [];
  const total = useMemo(() => (show ? show.price * seats.length : 0), [show, seats]);

  async function handleConfirm() {
    if (!show) {
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await bookingApi.create(token, {
        showId: show.id,
        seatIds: seats.map((seat) => seat.id),
        paymentOutcome,
      });
      setBooking(response);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!show || seats.length === 0) {
    return (
      <div className="empty-state">
        <h1>No booking in progress</h1>
        <p>Select a movie and seats first.</p>
        <Link to="/" className="button button--primary">
          Browse movies
        </Link>
      </div>
    );
  }

  return (
    <section className="grid dashboard-grid">
      <div className="panel panel--wide stack">
        <div>
          <p className="eyebrow">Confirm booking</p>
          <h1>{show.movie_title}</h1>
          <p>{show.theatre_name}</p>
          <p>{formatDateTime(show.datetime)}</p>
        </div>

        <div className="summary-grid">
          <div>
            <h3>Seats</h3>
            <p>{seats.map((seat) => `${seat.row_label}${seat.seat_number}`).join(", ")}</p>
          </div>
          <div>
            <h3>Total</h3>
            <p>{formatCurrency(total)}</p>
          </div>
        </div>

        <label>
          Simulate payment outcome
          <select value={paymentOutcome} onChange={(event) => setPaymentOutcome(event.target.value)}>
            <option value="success">Success</option>
            <option value="failure">Failure</option>
            <option value="random">Random</option>
          </select>
        </label>

        {error && <p className="error-text">{error}</p>}

        <button className="button button--primary" type="button" onClick={handleConfirm} disabled={isSubmitting}>
          {isSubmitting ? "Processing..." : "Confirm booking"}
        </button>
      </div>

      <aside className="panel stack">
        <h2>Payment result</h2>
        {booking ? (
          <>
            <p>Booking ID: <strong>{booking.booking_code}</strong></p>
            <p>Status: <strong>{booking.status}</strong></p>
            <p>Payment: <strong>{booking.payment_status}</strong></p>
            <Link to="/bookings" className="button button--primary">
              View booking history
            </Link>
          </>
        ) : (
          <p className="support-text">Your booking will be saved after payment simulation completes.</p>
        )}
      </aside>
    </section>
  );
}
