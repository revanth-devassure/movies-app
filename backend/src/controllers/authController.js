import { loginUser, registerUser } from "../services/authService.js";

export async function register(req, res) {
  const response = await registerUser(req.body);
  res.status(201).json(response);
}

export async function login(req, res) {
  const response = await loginUser(req.body);
  res.json(response);
}
