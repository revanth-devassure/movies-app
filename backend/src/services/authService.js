import bcrypt from "bcryptjs";
import { get, run } from "../db/database.js";
import { AppError } from "../utils/appError.js";
import { signToken } from "../utils/auth.js";

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function registerUser({ name, email, password }) {
  const existingUser = get("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);

  if (existingUser) {
    throw new AppError("An account with this email already exists.", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const result = run(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name.trim(), email.toLowerCase(), hashedPassword, "USER"],
  );

  const user = get("SELECT id, name, email, role FROM users WHERE id = ?", [
    result.lastInsertRowid,
  ]);

  return {
    token: signToken({ sub: user.id, role: user.role }),
    user: sanitizeUser(user),
  };
}

export async function loginUser({ email, password }) {
  const user = get("SELECT * FROM users WHERE email = ?", [email.toLowerCase()]);

  if (!user) {
    throw new AppError("Invalid email or password.", 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new AppError("Invalid email or password.", 401);
  }

  return {
    token: signToken({ sub: user.id, role: user.role }),
    user: sanitizeUser(user),
  };
}
