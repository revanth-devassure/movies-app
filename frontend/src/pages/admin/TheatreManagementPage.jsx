import { useEffect, useState } from "react";
import { theatreApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";

const emptyForm = {
  name: "",
  location: "",
  totalRows: 5,
  seatsPerRow: 10,
};

export function TheatreManagementPage() {
  const { token } = useAuth();
  const [theatres, setTheatres] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const loadTheatres = () =>
    theatreApi
      .list(token)
      .then((data) => setTheatres(data))
      .catch((requestError) => setError(requestError.message));

  useEffect(() => {
    loadTheatres();
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await theatreApi.create(token, form);
      setForm(emptyForm);
      await loadTheatres();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <section className="grid dashboard-grid">
      <form className="panel stack" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">Theatre management</p>
          <h1>Create theatre layouts</h1>
        </div>

        <label>
          Theatre name
          <input value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required />
        </label>
        <label>
          Location
          <input value={form.location} onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))} required />
        </label>
        <div className="split-fields">
          <label>
            Total rows
            <input type="number" min="1" value={form.totalRows} onChange={(event) => setForm((current) => ({ ...current, totalRows: event.target.value }))} required />
          </label>
          <label>
            Seats per row
            <input type="number" min="1" value={form.seatsPerRow} onChange={(event) => setForm((current) => ({ ...current, seatsPerRow: event.target.value }))} required />
          </label>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="button button--primary" type="submit">
          Add theatre
        </button>
      </form>

      <div className="grid two-column">
        {theatres.map((theatre) => (
          <article className="panel" key={theatre.id}>
            <h3>{theatre.name}</h3>
            <p>{theatre.location}</p>
            <p>
              Layout: {theatre.total_rows} rows × {theatre.seats_per_row} seats
            </p>
            <p>Scheduled shows: {theatre.total_shows}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
