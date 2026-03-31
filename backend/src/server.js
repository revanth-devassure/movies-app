import express from "express";
import cors from "cors";
import { authRoutes } from "./routes/authRoutes.js";
import { movieRoutes } from "./routes/movieRoutes.js";
import { theatreRoutes } from "./routes/theatreRoutes.js";
import { showRoutes } from "./routes/showRoutes.js";
import { bookingRoutes } from "./routes/bookingRoutes.js";
import { adminRoutes } from "./routes/adminRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { env } from "./config/env.js";
import { initSchema, isDatabaseSeeded } from "./db/schema.js";
import { seedDatabase } from "./db/seed.js";

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(env.uploadsDir));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/theatres", theatreRoutes);
app.use("/api/shows", showRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  initSchema();

  if (!isDatabaseSeeded()) {
    await seedDatabase();
  }

  app.listen(env.port, env.host, () => {
    console.log(`Backend running on http://${env.host}:${env.port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server", error);
  process.exitCode = 1;
});
