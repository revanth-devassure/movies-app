import {
  createMovie,
  deleteMovie,
  getMovieDetail,
  listMovies,
  updateMovie,
} from "../services/movieService.js";

export async function getMovies(req, res) {
  const movies = listMovies(req.query);
  res.json(movies);
}

export async function getMovie(req, res) {
  const movie = getMovieDetail(Number(req.params.movieId));
  res.json(movie);
}

export async function addMovie(req, res) {
  const movie = createMovie(req.body, req.file);
  res.status(201).json(movie);
}

export async function editMovie(req, res) {
  const movie = updateMovie(Number(req.params.movieId), req.body, req.file);
  res.json(movie);
}

export async function removeMovie(req, res) {
  deleteMovie(Number(req.params.movieId));
  res.status(204).send();
}
