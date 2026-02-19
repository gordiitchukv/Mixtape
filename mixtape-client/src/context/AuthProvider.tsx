import { useState, useEffect } from "react";
import { authApi } from "../api/auth";
import { AuthContext } from "./AuthContext";
import type { User } from "./AuthContext";
import { usePlayer } from "../hooks/usePlayer";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // ← ДОДАНО
  const isAuthenticated = !!user;
  const player = usePlayer();

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem("token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await authApi.me();
        if (data?.user) {
          setUser(data.user);
        }
      } catch (err) {
        console.warn("Помилка /auth/me:", err);
      } finally {
        setLoading(false); // ← дуже важливо
      }
    }
    loadUser();
  }, []);
  function login(user: User) {
    setUser(user);
  }
  function logout() {
    player.reset();
    localStorage.removeItem("token");
    setUser(null);
  }
  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, loading, login, logout }}
    >
      {" "}
      {children}{" "}
    </AuthContext.Provider>
  );
}
