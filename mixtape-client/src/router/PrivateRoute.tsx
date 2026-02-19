import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function PrivateRoute() {
  const { user, loading } = useAuth();

  // Поки перевіряємо токен
  if (loading) {
    return (
      <p style={{ padding: "2rem", textAlign: "center" }}>Завантаження...</p>
    );
  }

  // Якщо не авторизований — на логін
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ Авторизований → рендеримо вкладений роут
  return <Outlet />;
}
