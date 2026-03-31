import { Router } from "express";
import multer from "multer";
import path from "node:path";
import {
  addMovie,
  editMovie,
  getMovie,
  getMovies,
  removeMovie,
} from "../controllers/movieController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { env } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const storage = multer.diskStorage({
  destination: (_, __, callback) => {
    callback(null, env.uploadsDir);
  },
  filename: (_, file, callback) => {
    const extension = path.extname(file.originalname);
    const safeName = file.originalname
      .replace(extension, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    callback(null, `${Date.now()}-${safeName}${extension}`);
  },
});

const upload = multer({ storage });

export const movieRoutes = Router();

movieRoutes.get("/", asyncHandler(getMovies));
movieRoutes.get("/:movieId", asyncHandler(getMovie));
movieRoutes.post(
  "/",
  authenticate,
  authorize("ADMIN"),
  upload.single("posterFile"),
  asyncHandler(addMovie),
);
movieRoutes.put(
  "/:movieId",
  authenticate,
  authorize("ADMIN"),
  upload.single("posterFile"),
  asyncHandler(editMovie),
);
movieRoutes.delete(
  "/:movieId",
  authenticate,
  authorize("ADMIN"),
  asyncHandler(removeMovie),
);
