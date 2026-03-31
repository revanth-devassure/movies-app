import { useEffect, useState } from "react";
import { movieApi } from "../../services/api.js";
import { MovieCard } from "../../components/MovieCard.jsx";

const initialFilters = {
  search: "",
  genre: "",
  language: "",
  date: "",
};

export function MovieListPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [movies, setMovies] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    movieApi
      .list()
      .then((data) => setCatalog(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError("");

    movieApi
      .list(filters)
      .then((data) => setMovies(data))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, [filters]);

  const genres = [...new Set(catalog.map((movie) => movie.genre))];
  const languages = [...new Set(catalog.map((movie) => movie.language))];

  return (
    <section className="stack stack--xl">
      <div className="hero-panel">
        <div>
          <p className="eyebrow">Now showing</p>
          <h1>Find the right movie, theatre, and showtime without the usual friction.</h1>
          <p className="support-text">
            Filter by genre, language, and date, then move straight into live seat selection.
          </p>
        </div>
        <div className="hero-panel__stats">
          <strong>{movies.length}</strong>
          <span>Movies matching your filters</span>
        </div>
      </div>

      <div className="filter-bar">
        <input
          placeholder="Search title or description"
          value={filters.search}
          onChange={(event) =>
            setFilters((current) => ({ ...current, search: event.target.value }))
          }
        />
        <select
          value={filters.genre}
          onChange={(event) => setFilters((current) => ({ ...current, genre: event.target.value }))}
        >
          <option value="">All genres</option>
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
        <select
          value={filters.language}
          onChange={(event) =>
            setFilters((current) => ({ ...current, language: event.target.value }))
          }
        >
          <option value="">All languages</option>
          {languages.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={filters.date}
          onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))}
        />
        <button type="button" className="button button--ghost" onClick={() => setFilters(initialFilters)}>
          Reset
        </button>
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading ? <p className="support-text">Loading movies...</p> : null}

      <div className="grid two-column">
        {movies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {!loading && movies.length === 0 ? (
        <div className="empty-state">
          <h2>No movies matched your filters</h2>
          <p>Try broadening the search or pick a different date.</p>
        </div>
      ) : null}
    </section>
  );
}
