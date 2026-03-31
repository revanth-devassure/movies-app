import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { showApi } from "../../services/api.js";
import { formatCurrency, formatDateTime } from "../../utils/formatters.js";
import { SeatMap } from "../../components/SeatMap.jsx";

export function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadSeatMap() {
      try {
        const response = await showApi.seatMap(showId);

        if (!mounted) {
          return;
        }

        setPayload(response);
        setSelectedSeats((current) =>
          current.filter((seat) =>
            response.seats.some((nextSeat) => nextSeat.id === seat.id && nextSeat.status !== "BOOKED"),
          ),
        );
      } catch (requestError) {
        if (mounted) {
          setError(requestError.message);
        }
      }
    }

    loadSeatMap();
    const interval = window.setInterval(loadSeatMap, 5000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, [showId]);

  const total = useMemo(
    () => (payload?.show ? selectedSeats.length * payload.show.price : 0),
    [payload, selectedSeats],
  );

  function handleToggle(seat) {
    setSelectedSeats((current) =>
      current.some((selectedSeat) => selectedSeat.id === seat.id)
        ? current.filter((selectedSeat) => selectedSeat.id !== seat.id)
        : [...current, seat],
    );
  }

  function handleContinue() {
    navigate("/booking-summary", {
      state: {
        show: payload.show,
        seats: selectedSeats,
      },
    });
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!payload) {
    return <p className="support-text">Loading seat map...</p>;
  }

  return (
    <section className="grid dashboard-grid">
      <div className="panel panel--wide">
        <div className="stack">
          <div>
            <p className="eyebrow">Seat selection</p>
            <h1>{payload.show.movie_title}</h1>
            <p>{payload.show.theatre_name}</p>
            <p>{formatDateTime(payload.show.datetime)}</p>
          </div>
          <div className="screen-marker">Screen this way</div>
          <SeatMap
            seats={payload.seats}
            selectedSeatIds={selectedSeats.map((seat) => seat.id)}
            onToggle={handleToggle}
          />
        </div>
      </div>

      <aside className="panel">
        <div className="stack">
          <h2>Booking summary</h2>
          <p>{selectedSeats.length} seats selected</p>
          <p>
            Seats:{" "}
            {selectedSeats.length > 0
              ? selectedSeats.map((seat) => `${seat.row_label}${seat.seat_number}`).join(", ")
              : "Choose seats to continue"}
          </p>
          <p>{formatCurrency(payload.show.price)} per seat</p>
          <h3>{formatCurrency(total)}</h3>
          <button
            type="button"
            className="button button--primary"
            disabled={selectedSeats.length === 0}
            onClick={handleContinue}
          >
            Continue to payment
          </button>
          <p className="support-text">Seat availability refreshes every 5 seconds.</p>
        </div>
      </aside>
    </section>
  );
}
