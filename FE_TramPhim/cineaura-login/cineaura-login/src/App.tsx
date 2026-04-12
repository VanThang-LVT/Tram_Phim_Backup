import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { LoginPage } from "./login/LoginPage";
import { HomePage } from "./pages/HomePage";
import { MovieDetailPage } from "./pages/MovieDetailPage";
import { MovieListPage } from "./pages/MovieListPage";
import { ShowtimePage } from "./pages/ShowtimePage";
import { ProfilePage } from "./pages/ProfilePage";
import { RegisterPage } from "./pages/RegisterPage";
import { PaymentPage } from "./pages/PaymentPage";
import { SeatSelectionPage } from "./pages/SeatSelectionPage";

import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminMoviesPage } from "./pages/admin/AdminMoviesPage";
import { AdminShowtimesPage } from "./pages/admin/AdminShowtimesPage";
import { AdminRoomSeatPage } from "./pages/admin/AdminRoomSeatPage";
import { AdminRevenuePage } from "./pages/admin/AdminRevenuePage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* USER ROUTES */}
        <Route path="/" element={<HomePage />} />
        <Route path="/phim" element={<MovieListPage />} />
        <Route path="/lich-chieu" element={<ShowtimePage />} />
        <Route path="/phim/:movieId" element={<MovieDetailPage />} />
        <Route path="/dat-ve/:showtimeId" element={<SeatSelectionPage />} />
        <Route path="/thanh-toan" element={<PaymentPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/ho-so" element={<ProfilePage />} />

        {/* ADMIN ROUTES */}
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/phim" element={<AdminMoviesPage />} />
        <Route path="/admin/suat-chieu" element={<AdminShowtimesPage />} />
        <Route path="/admin/rap" element={<AdminRoomSeatPage />} />
        <Route path="/admin/doanh-thu" element={<AdminRevenuePage />} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
}