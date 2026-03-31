import { Router } from "express";
import {
  bookSeats,
  cancelAdminBooking,
  getAdminBookingList,
  getMyBookings,
} from "../controllers/bookingController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const bookingRoutes = Router();

bookingRoutes.post("/", authenticate, authorize("USER", "ADMIN"), asyncHandler(bookSeats));
bookingRoutes.get("/me", authenticate, authorize("USER", "ADMIN"), asyncHandler(getMyBookings));
bookingRoutes.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(getAdminBookingList),
);
bookingRoutes.patch(
  "/admin/:bookingId/cancel",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(cancelAdminBooking),
);
