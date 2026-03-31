import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await login(form);
      const destination =
        response.user.role === "ADMIN"
          ? "/admin/dashboard"
          : location.state?.from?.pathname || "/";
      navigate(destination, { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="auth-card">
      <div>
        <p className="eyebrow">Welcome back</p>
        <h1>Sign in to continue booking</h1>
        <p className="support-text">
          Demo user: <code>user@movies.local</code> / <code>User@123</code>
          <br />
          Demo admin: <code>admin@movies.local</code> / <code>Admin@123</code>
        </p>
      </div>

      <form className="stack" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
            required
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button className="button button--primary" disabled={isSubmitting} type="submit">
          {isSubmitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <p className="support-text">
        Need an account? <Link to="/register">Create one</Link>
      </p>
    </section>
  );
}
