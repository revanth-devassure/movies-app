import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function NavLinks() {
  const { isAuthenticated, user, logout } = useAuth();
  const navClassName = ({ isActive }) => (isActive ? "active" : "");

  return (
    <div className="nav-links">
      <NavLink to="/" className={navClassName}>
        Movies
      </NavLink>

      {isAuthenticated && user?.role !== "ADMIN" && (
        <NavLink to="/bookings" className={navClassName}>
          My bookings
        </NavLink>
      )}

      {user?.role === "ADMIN" && (
        <>
          <NavLink to="/admin/dashboard" className={navClassName}>
            Dashboard
          </NavLink>
          <NavLink to="/admin/movies" className={navClassName}>
            Movies
          </NavLink>
          <NavLink to="/admin/theatres" className={navClassName}>
            Theatres
          </NavLink>
          <NavLink to="/admin/shows" className={navClassName}>
            Shows
          </NavLink>
          <NavLink to="/admin/bookings" className={navClassName}>
            Bookings
          </NavLink>
        </>
      )}

      {!isAuthenticated ? (
        <>
          <NavLink to="/login" className={navClassName}>
            Login
          </NavLink>
          <NavLink to="/register" className={navClassName}>
            Register
          </NavLink>
        </>
      ) : (
        <button type="button" className="button button--ghost" onClick={logout}>
          Logout
        </button>
      )}
    </div>
  );
}

export function AppLayout() {
  const { user } = useAuth();

  return (
    <div className="app-shell">
      <div className="ambient ambient--one" />
      <div className="ambient ambient--two" />

      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand__mark">MT</span>
          <span>
            <strong>Movie Tickets</strong>
            <small>{user ? `${user.name} • ${user.role}` : "Book your next show"}</small>
          </span>
        </Link>
        <NavLinks />
      </header>

      <main className="page-shell">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <p>Movie Tickets</p>
          <Link to="/privacy-policy">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
}
