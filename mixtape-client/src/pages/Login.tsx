import type { FormEvent } from "react";
import axios from "axios";
import HeaderAuth from "../components/Header/HeaderAuth";
import { authApi } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import PasswordInput from "../components/ui/PasswordInput";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth(); // ← ДОДАНО

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;

    const data = {
      email: form.email.value,
      password: form.password.value,
    };

    try {
      const res = await authApi.login(data);

      // 🔥 ЗБЕРЕГАЄМО ТОКЕН
      localStorage.setItem("token", res.token);

      // 🔥 ВСТАНОВЛЮЄМО КОРИСТУВАЧА В КОНТЕКСТ
      login(res.user);

      alert("Вхід успішний!");
      navigate("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.error || "Помилка входу");
      } else {
        alert("Невідома помилка");
      }
    }
  };

  return (
    <>
      <HeaderAuth />

      <div className="container">
        <div className="card card--auth">
          <h1 className="card__title">Вхід</h1>
          <p className="card__subtitle">
            Продовжуй слухати й створювати власні мікстейли.
          </p>

          <form className="form" onSubmit={handleSubmit}>
            <div className="form__field">
              <label className="form__label">Електронна пошта</label>
              <input
                className="form__input"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form__field">
              <label className="form__label">Пароль</label>
              <PasswordInput name="password" placeholder="•••••••" required />
            </div>

            <div className="form__inline">
              <input type="checkbox" id="remember" />
              <label htmlFor="remember">Запамʼятати мене</label>
            </div>

            <div className="form__actions">
              <button type="submit" className="btn btn--primary">
                Увійти
              </button>
            </div>

            <div className="form__inline">
              <span>Немає акаунта?</span>
              <a href="/register">Зареєструватися</a>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
