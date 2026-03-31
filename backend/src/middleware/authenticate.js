import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { get } from "../db/database.js";
import { AppError } from "../utils/appError.js";

export function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return next(new AppError("Authentication required.", 401));
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, env.jwtSecret);
    const user = get("SELECT id, name, email, role FROM users WHERE id = ?", [payload.sub]);

    if (!user) {
      throw new AppError("User session is no longer valid.", 401);
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(new AppError("Invalid or expired token.", 401));
  }
}
