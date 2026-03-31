import { getDashboardStats } from "../services/adminService.js";

export async function getDashboard(req, res) {
  res.json(getDashboardStats());
}
