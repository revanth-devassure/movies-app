export function SeatMap({ seats, selectedSeatIds, onToggle }) {
  const groupedSeats = seats.reduce((accumulator, seat) => {
    accumulator[seat.row_label] = accumulator[seat.row_label] ?? [];
    accumulator[seat.row_label].push(seat);
    return accumulator;
  }, {});

  return (
    <div className="seat-map">
      <div className="seat-legend">
        <span><i className="seat seat--available" />Available</span>
        <span><i className="seat seat--selected" />Selected</span>
        <span><i className="seat seat--booked" />Booked</span>
      </div>

      {Object.entries(groupedSeats).map(([rowLabel, rowSeats]) => (
        <div className="seat-row" key={rowLabel}>
          <strong>{rowLabel}</strong>
          <div className="seat-row__grid">
            {rowSeats.map((seat) => {
              const isSelected = selectedSeatIds.includes(seat.id);
              const state = seat.status === "BOOKED" ? "booked" : isSelected ? "selected" : "available";

              return (
                <button
                  key={seat.id}
                  type="button"
                  className={`seat seat--${state}`}
                  onClick={() => onToggle(seat)}
                  disabled={seat.status === "BOOKED"}
                >
                  {seat.seat_number}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
