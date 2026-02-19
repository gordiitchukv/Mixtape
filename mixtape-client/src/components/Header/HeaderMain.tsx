import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { usePlayer } from "../../hooks/usePlayer";
import SearchBar from "../Search/SearchBar";
import { avatarGradient } from "../../utils/avatar";

export default function HeaderMain() {
  const { user } = useAuth();
  const player = usePlayer();
  const navigate = useNavigate();

  function handleLoginClick() {
    // 🔥 зупиняємо програвання
    player.reset();

    // 👉 переходимо на логін
    navigate("/login");
  }

  return (
    <header className="header">
      <div className="container">
        <div className="header__inner">
          {/* ЛОГО → головна */}
          <Link to="/" className="logo">
            MIXTAPE
          </Link>

          {/* ПОШУК */}
          <SearchBar />

          {/* КНОПКИ СПРАВА */}
          <div className="header-main__actions">
            {user ? (
              <>
                {/* Створити плейлист — ТІЛЬКИ для залогіненого */}
                <button
                  type="button"
                  className="btn btn--ghost header-main__create"
                  onClick={() => navigate("/playlists/create")}
                >
                  Створити плейлист
                </button>

                {/* Профіль */}
                <button
                  type="button"
                  className="header__user-btn header-main__profile"
                  onClick={() => navigate("/profile")}
                >
                  <span
                    className="header__user-avatar header-main__avatar"
                    style={{
                      background: avatarGradient(user.avatar_seed),
                    }}
                  />

                  <span className="header-main__profile-text">
                    {user.first_name}
                  </span>
                </button>
              </>
            ) : (
              <>
                {/* Кнопка УВІЙТИ — для гостя */}
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={handleLoginClick}
                >
                  Увійти
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
