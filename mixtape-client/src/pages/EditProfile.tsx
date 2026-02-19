import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { authApi } from "../api/auth";
import { useNavigate } from "react-router-dom";

export default function EditProfile() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(user?.first_name || "");
  const [lastName, setLastName] = useState(user?.last_name || "");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await authApi.update({
        first_name: firstName,
        last_name: lastName,
      });

      // оновлюємо контекст
      login(res.user);

      alert("Профіль оновлено!");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      alert("Помилка оновлення профілю");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="card card--auth">
        <h1 className="card__title">Редагування профілю</h1>

        <form onSubmit={handleSubmit} className="form">
          <div className="form__field">
            <label className="form__label">Ім’я</label>
            <input
              className="form__input"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
          </div>

          <div className="form__field">
            <label className="form__label">Прізвище</label>
            <input
              className="form__input"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </div>

          <div className="form__actions">
            <button
              className="btn btn--primary"
              type="submit"
              disabled={loading}
            >
              {loading ? "Збереження..." : "Зберегти зміни"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
