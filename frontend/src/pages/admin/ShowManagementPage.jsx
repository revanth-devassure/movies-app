import { useEffect, useState } from "react";
import { movieApi, showApi, theatreApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatCurrency, formatDateTime, toDateInputValue } from "../../utils/formatters.js";

const emptyForm = {
  movieId: "",
  theatreId: "",
  datetime: "",
  price: 250,
};

export function ShowManagementPage() {
  const { token } = useAuth();
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [shows, setShows] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [movieList, theatreList, showList] = await Promise.all([
        movieApi.list(),
        theatreApi.list(token),
        showApi.adminList(token),
      ]);
      setMovies(movieList);
      setTheatres(theatreList);
      setShows(showList);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  useEffect(() => {
    loadData();
  }, [token]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      if (editingId) {
        await showApi.update(token, editingId, form);
      } else {
        await showApi.create(token, form);
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadData();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  function startEditing(show) {
    setEditingId(show.id);
    setForm({
      movieId: show.movie_id,
      theatreId: show.theatre_id,
      datetime: toDateInputValue(show.datetime),
      price: show.price,
    });
  }

  async function handleDelete(showId) {
    if (!window.confirm("Delete this show?")) {
      return;
    }

    try {
      await showApi.remove(token, showId);
      await loadData();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <section className="grid dashboard-grid">
      <form className="panel stack" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">{editingId ? "Edit show" : "Create show"}</p>
          <h1>Show management</h1>
        </div>

        <label>
          Movie
          <select value={form.movieId} onChange={(event) => setForm((current) => ({ ...current, movieId: event.target.value }))} required>
            <option value="">Select movie</option>
            {movies.map((movie) => (
              <option key={movie.id} value={movie.id}>
                {movie.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Theatre
          <select value={form.theatreId} onChange={(event) => setForm((current) => ({ ...current, theatreId: event.target.value }))} required>
            <option value="">Select theatre</option>
            {theatres.map((theatre) => (
              <option key={theatre.id} value={theatre.id}>
                {theatre.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date & time
          <input type="datetime-local" value={form.datetime} onChange={(event) => setForm((current) => ({ ...current, datetime: event.target.value }))} required />
        </label>
        <label>
          Seat price
          <input type="number" min="1" value={form.price} onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))} required />
        </label>

        {error && <p className="error-text">{error}</p>}

        <div className="button-row">
          <button className="button button--primary" type="submit">
            {editingId ? "Update show" : "Create show"}
          </button>
          {editingId ? (
            <button type="button" className="button button--ghost" onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}>
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      <div className="stack">
        {shows.map((show) => (
          <article className="panel" key={show.id}>
            <h3>{show.movie_title}</h3>
            <p>{show.theatre_name} • {show.theatre_location}</p>
            <p>{formatDateTime(show.datetime)}</p>
            <p>{formatCurrency(show.price)}</p>
            <div className="button-row">
              <button type="button" className="button button--ghost" onClick={() => startEditing(show)}>
                Edit
              </button>
              <button type="button" className="button button--danger" onClick={() => handleDelete(show.id)}>
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
