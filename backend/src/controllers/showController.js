import {
  createShow,
  deleteShow,
  getSeatAvailability,
  listAdminShows,
  updateShow,
} from "../services/showService.js";

export async function getAdminShows(req, res) {
  res.json(listAdminShows());
}

export async function getShowSeats(req, res) {
  res.json(getSeatAvailability(Number(req.params.showId)));
}

export async function addShow(req, res) {
  const show = createShow(req.body);
  res.status(201).json(show);
}

export async function editShow(req, res) {
  const show = updateShow(Number(req.params.showId), req.body);
  res.json(show);
}

export async function removeShow(req, res) {
  deleteShow(Number(req.params.showId));
  res.status(204).send();
}
