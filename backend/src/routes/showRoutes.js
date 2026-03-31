import { Router } from "express";
import {
  addShow,
  editShow,
  getAdminShows,
  getShowSeats,
  removeShow,
} from "../controllers/showController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const showRoutes = Router();

showRoutes.get("/admin", authenticate, authorize("ADMIN"), asyncHandler(getAdminShows));
showRoutes.get("/:showId/seats", asyncHandler(getShowSeats));
showRoutes.post("/", authenticate, authorize("ADMIN"), asyncHandler(addShow));
showRoutes.put("/:showId", authenticate, authorize("ADMIN"), asyncHandler(editShow));
showRoutes.delete(
  "/:showId",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(removeShow),
);
