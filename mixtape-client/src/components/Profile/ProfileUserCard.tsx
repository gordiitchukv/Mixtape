import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { avatarGradient } from "../../utils/avatar";

type Props = {
  playlistsCount: number;
  totalTracks: number;
  likedCount?: number;
};

export default function ProfileUserCard({
  playlistsCount,
  totalTracks,
  likedCount = 0,
}: Props) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  // ✅ єдине джерело правди для аватарів
  const avatarBackground = avatarGradient(user.avatar_seed);

  return (
    <aside className="profile__sidebar">
      <div
        className="profile__avatar"
        style={{ background: avatarBackground }}
      />

      <h2 className="profile__name">
        {user.first_name} {user.last_name}
      </h2>

      <p className="profile__email">{user.email}</p>

      <div className="profile__stats">
        <div className="profile-stat">
          <div className="profile-stat__value">{playlistsCount}</div>
          <div>Мої плейлисти</div>
        </div>

        <div className="profile-stat">
          <div className="profile-stat__value">{likedCount}</div>
          <div>Вподобані</div>
        </div>

        <div className="profile-stat">
          <div className="profile-stat__value">{totalTracks}</div>
          <div>Треки у плейлистах</div>
        </div>
      </div>

      <div className="profile__actions">
        <button
          className="btn btn--ghost"
          onClick={() => navigate("/profile/edit")}
        >
          Редагувати профіль
        </button>

        <button className="btn btn--ghost" onClick={logout}>
          Вийти
        </button>
      </div>
    </aside>
  );
}
