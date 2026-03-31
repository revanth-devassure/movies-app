import { Router } from "express";
import { getDashboard } from "../controllers/adminController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const adminRoutes = Router();

adminRoutes.get("/dashboard", authenticate, authorize("ADMIN"), asyncHandler(getDashboard));
