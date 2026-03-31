import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { LoginPage } from "./pages/auth/LoginPage.jsx";
import { RegisterPage } from "./pages/auth/RegisterPage.jsx";
import { MovieListPage } from "./pages/movies/MovieListPage.jsx";
import { MovieDetailsPage } from "./pages/movies/MovieDetailsPage.jsx";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage.jsx";
import { SeatSelectionPage } from "./pages/user/SeatSelectionPage.jsx";
import { BookingSummaryPage } from "./pages/user/BookingSummaryPage.jsx";
import { BookingHistoryPage } from "./pages/user/BookingHistoryPage.jsx";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage.jsx";
import { MovieManagementPage } from "./pages/admin/MovieManagementPage.jsx";
import { TheatreManagementPage } from "./pages/admin/TheatreManagementPage.jsx";
import { ShowManagementPage } from "./pages/admin/ShowManagementPage.jsx";
import { BookingManagementPage } from "./pages/admin/BookingManagementPage.jsx";

function NotFoundPage() {
  return (
    <section className="empty-state">
      <h1>Page not found</h1>
      <p>The route you requested does not exist.</p>
    </section>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<MovieListPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/movies/:movieId" element={<MovieDetailsPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

        <Route element={<ProtectedRoute allowedRoles={["USER", "ADMIN"]} />}>
          <Route path="/shows/:showId/seats" element={<SeatSelectionPage />} />
          <Route path="/booking-summary" element={<BookingSummaryPage />} />
          <Route path="/bookings" element={<BookingHistoryPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/movies" element={<MovieManagementPage />} />
          <Route path="/admin/theatres" element={<TheatreManagementPage />} />
          <Route path="/admin/shows" element={<ShowManagementPage />} />
          <Route path="/admin/bookings" element={<BookingManagementPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
