import type { FormEvent } from "react";
import axios from "axios";
import HeaderAuth from "../components/Header/HeaderAuth";
import PasswordInput from "../components/ui/PasswordInput";
import { authApi } from "../api/auth";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.currentTarget;

    const data = {
      first_name: form.first_name.value,
      last_name: form.last_name.value,
      email: form.email.value,
      password: form.password.value,
    };

    try {
      await authApi.register(data);
      alert("Реєстрація успішна!");
      navigate("/login"); // 🔥 замість window.location.href
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        alert(err.response?.data?.error || "Помилка реєстрації");
      } else {
        alert("Невідома помилка");
      }

      console.error(err);
    }
  };

  return (
    <>
      <HeaderAuth />

      <div className="container">
        <div className="card card--auth">
          <h1 className="card__title">Створення акаунта</h1>
          <p className="card__subtitle">
            Зберігай свої плейлісти та відкривай нові мікстейли.
          </p>

          <form className="form" onSubmit={handleSubmit}>
            {/* Ім'я + Прізвище */}
            <div className="form__row">
              <div className="form__field">
                <label className="form__label">Імʼя</label>
                <input
                  className="form__input"
                  name="first_name"
                  type="text"
                  placeholder="Іван"
                  required
                />
              </div>

              <div className="form__field">
                <label className="form__label">Прізвище</label>
                <input
                  className="form__input"
                  name="last_name"
                  type="text"
                  placeholder="Петренко"
                  required
                />
              </div>
            </div>

            {/* Email */}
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

            {/* Пароль */}
            <div className="form__field">
              <label className="form__label">Пароль</label>
              <PasswordInput name="password" placeholder="•••••••" required />
            </div>

            {/* Підтвердження пароля */}
            <div className="form__field">
              <label className="form__label">Підтвердження пароля</label>
              <PasswordInput
                name="password_confirm"
                placeholder="•••••••"
                required
              />
            </div>

            {/* Чекбокс */}
            <div className="form__inline">
              <input type="checkbox" id="terms" required />
              <label htmlFor="terms">Я погоджуюсь з умовами використання</label>
            </div>

            {/* Кнопки */}
            <div className="form__actions">
              <button type="submit" className="btn btn--primary">
                Зареєструватися
              </button>
            </div>

            {/* Посилання */}
            <div className="form__inline">
              <span>Вже маєш акаунт?</span>
              <a href="/login">Увійти</a>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
