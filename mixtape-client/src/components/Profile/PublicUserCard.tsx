import { avatarGradient } from "../../utils/avatar";

type Props = {
  user: {
    first_name: string;
    last_name: string;
    email: string;
    avatar_seed?: string | null;
  };
  playlistsCount: number;
  totalTracks: number;
};

export default function PublicUserCard({
  user,
  playlistsCount,
  totalTracks,
}: Props) {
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

      <p className="profile__email profile__email--public">{user.email}</p>

      <div className="profile__stats">
        <div className="profile-stat">
          <div className="profile-stat__value">{playlistsCount}</div>
          <div>Плейлисти</div>
        </div>

        <div className="profile-stat">
          <div className="profile-stat__value">{totalTracks}</div>
          <div>Треки у плейлистах</div>
        </div>
      </div>
    </aside>
  );
}
