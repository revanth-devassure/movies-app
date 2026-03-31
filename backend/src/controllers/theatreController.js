import { createTheatre, listTheatres } from "../services/theatreService.js";

export async function getTheatres(req, res) {
  const theatres = listTheatres();
  res.json(theatres);
}

export async function addTheatre(req, res) {
  const theatre = createTheatre(req.body);
  res.status(201).json(theatre);
}
