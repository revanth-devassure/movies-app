import { Link } from "react-router-dom";
import { formatDateTime, resolvePoster } from "../utils/formatters.js";

export function MovieCard({ movie }) {
  return (
    <article className="movie-card">
      <img src={resolvePoster(movie.poster)} alt={movie.title} className="movie-card__image" />
      <div className="movie-card__content">
        <div className="eyebrow-row">
          <span className="pill">{movie.genre}</span>
          <span className="pill pill--muted">{movie.language}</span>
        </div>
        <h3>{movie.title}</h3>
        <p>{movie.description}</p>
        <dl className="meta-grid">
          <div>
            <dt>Duration</dt>
            <dd>{movie.duration} min</dd>
          </div>
          <div>
            <dt>Rating</dt>
            <dd>{movie.rating}</dd>
          </div>
          <div>
            <dt>Shows</dt>
            <dd>{movie.show_count}</dd>
          </div>
          <div>
            <dt>Next show</dt>
            <dd>{movie.next_showtime ? formatDateTime(movie.next_showtime) : "TBA"}</dd>
          </div>
        </dl>
        <Link to={`/movies/${movie.id}`} className="button button--primary">
          View details
        </Link>
      </div>
    </article>
  );
}
