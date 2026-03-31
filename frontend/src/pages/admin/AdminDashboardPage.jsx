import { useEffect, useState } from "react";
import { adminApi } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatCurrency } from "../../utils/formatters.js";

export function AdminDashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi
      .dashboard(token)
      .then((data) => setStats(data))
      .catch((requestError) => setError(requestError.message));
  }, [token]);

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (!stats) {
    return <p className="support-text">Loading dashboard...</p>;
  }

  return (
    <section className="stack stack--xl">
      <div>
        <p className="eyebrow">Admin dashboard</p>
        <h1>Monitor bookings, catalog health, and mock revenue in one place.</h1>
      </div>

      <div className="grid four-column">
        <article className="stat-card">
          <small>Total bookings</small>
          <strong>{stats.total_bookings}</strong>
        </article>
        <article className="stat-card">
          <small>Total revenue</small>
          <strong>{formatCurrency(stats.total_revenue)}</strong>
        </article>
        <article className="stat-card">
          <small>Active movies</small>
          <strong>{stats.active_movies}</strong>
        </article>
        <article className="stat-card">
          <small>Scheduled shows</small>
          <strong>{stats.scheduled_shows}</strong>
        </article>
      </div>
    </section>
  );
}
