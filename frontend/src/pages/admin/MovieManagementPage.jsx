import { useEffect, useState } from "react";
import { movieApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { resolvePoster } from "../../utils/formatters.js";

const emptyForm = {
  title: "",
  description: "",
  duration: 120,
  genre: "",
  language: "",
  rating: 0,
  poster: "",
};

export function MovieManagementPage() {
  const { token } = useAuth();
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [posterFile, setPosterFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadMovies = () =>
    movieApi
      .list()
      .then((data) => setMovies(data))
      .catch((requestError) => setError(requestError.message));

  useEffect(() => {
    loadMovies();
  }, []);

  function resetForm() {
    setForm(emptyForm);
    setPosterFile(null);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (posterFile) {
      body.append("posterFile", posterFile);
    }

    try {
      if (editingId) {
        await movieApi.update(token, editingId, body);
      } else {
        await movieApi.create(token, body);
      }
      resetForm();
      await loadMovies();
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  async function handleDelete(movieId) {
    if (!window.confirm("Delete this movie from the active catalog?")) {
      return;
    }

    try {
      await movieApi.remove(token, movieId);
      await loadMovies();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function startEditing(movie) {
    setEditingId(movie.id);
    setForm({
      title: movie.title,
      description: movie.description,
      duration: movie.duration,
      genre: movie.genre,
      language: movie.language,
      rating: movie.rating,
      poster: movie.poster ?? "",
    });
  }

  return (
    <section className="grid dashboard-grid">
      <form className="panel stack" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">{editingId ? "Edit movie" : "Add movie"}</p>
          <h1>Movie management</h1>
        </div>

        <label>
          Title
          <input value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} required />
        </label>
        <label>
          Description
          <textarea value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} required rows={4} />
        </label>
        <div className="split-fields">
          <label>
            Duration
            <input type="number" min="1" value={form.duration} onChange={(event) => setForm((current) => ({ ...current, duration: event.target.value }))} required />
          </label>
          <label>
            Rating
            <input type="number" min="0" max="10" step="0.1" value={form.rating} onChange={(event) => setForm((current) => ({ ...current, rating: event.target.value }))} />
          </label>
        </div>
        <div className="split-fields">
          <label>
            Genre
            <input value={form.genre} onChange={(event) => setForm((current) => ({ ...current, genre: event.target.value }))} required />
          </label>
          <label>
            Language
            <input value={form.language} onChange={(event) => setForm((current) => ({ ...current, language: event.target.value }))} required />
          </label>
        </div>
        <label>
          Poster URL
          <input value={form.poster} onChange={(event) => setForm((current) => ({ ...current, poster: event.target.value }))} />
        </label>
        <label>
          Or upload poster
          <input type="file" accept="image/*" onChange={(event) => setPosterFile(event.target.files?.[0] ?? null)} />
        </label>

        {error && <p className="error-text">{error}</p>}

        <div className="button-row">
          <button type="submit" className="button button--primary">
            {editingId ? "Update movie" : "Create movie"}
          </button>
          {editingId ? (
            <button type="button" className="button button--ghost" onClick={resetForm}>
              Cancel edit
            </button>
          ) : null}
        </div>
      </form>

      <div className="stack">
        {movies.map((movie) => (
          <article className="movie-card" key={movie.id}>
            <img src={resolvePoster(movie.poster)} alt={movie.title} className="movie-card__image" />
            <div className="movie-card__content">
              <h3>{movie.title}</h3>
              <p>{movie.genre} • {movie.language}</p>
              <p>{movie.show_count} active shows</p>
              <div className="button-row">
                <button type="button" className="button button--ghost" onClick={() => startEditing(movie)}>
                  Edit
                </button>
                <button type="button" className="button button--danger" onClick={() => handleDelete(movie.id)}>
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
