import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { movieApi } from "../../services/api.js";
import { formatCurrency, formatDateTime, resolvePoster } from "../../utils/formatters.js";

export function MovieDetailsPage() {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    movieApi
      .get(movieId)
      .then((data) => setMovie(data))
      .catch((requestError) => setError(requestError.message));
  }, [movieId]);

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!movie) {
    return <p className="support-text">Loading movie details...</p>;
  }

  return (
    <section className="stack stack--xl">
      <article className="detail-hero">
        <img src={resolvePoster(movie.poster)} alt={movie.title} className="detail-hero__image" />
        <div className="detail-hero__content">
          <div className="eyebrow-row">
            <span className="pill">{movie.genre}</span>
            <span className="pill pill--muted">{movie.language}</span>
            <span className="pill pill--muted">{movie.duration} min</span>
          </div>
          <h1>{movie.title}</h1>
          <p>{movie.description}</p>
          <div className="stat-strip">
            <div>
              <small>Rating</small>
              <strong>{movie.rating}</strong>
            </div>
            <div>
              <small>Showtimes</small>
              <strong>{movie.shows.length}</strong>
            </div>
          </div>
        </div>
      </article>

      <div className="stack">
        <h2>Available showtimes</h2>
        <div className="grid two-column">
          {movie.shows.map((show) => (
            <article className="panel" key={show.id}>
              <h3>{show.theatre_name}</h3>
              <p>{show.theatre_location}</p>
              <p>{formatDateTime(show.datetime)}</p>
              <p>{formatCurrency(show.price)} per seat</p>
              <p>{show.available_seats} seats available</p>
              <Link to={`/shows/${show.id}/seats`} className="button button--primary">
                Select seats
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
