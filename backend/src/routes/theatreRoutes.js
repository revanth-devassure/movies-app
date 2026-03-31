import { Router } from "express";
import { addTheatre, getTheatres } from "../controllers/theatreController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const theatreRoutes = Router();

theatreRoutes.get("/", authenticate, authorize("ADMIN"), asyncHandler(getTheatres));
theatreRoutes.post("/", authenticate, authorize("ADMIN"), asyncHandler(addTheatre));
