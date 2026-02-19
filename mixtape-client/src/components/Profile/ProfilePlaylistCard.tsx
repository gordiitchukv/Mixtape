import { useNavigate } from "react-router-dom";
import type { PlaylistPreview } from "../../types/playlist";
import { useAuth } from "../../hooks/useAuth";

type PlaylistCardProps = {
  playlist: PlaylistPreview;
  showAuthor?: boolean;
};

/* ----------------------------------
   COMPONENT
---------------------------------- */

export default function ProfilePlaylistCard({
  playlist,
  showAuthor = false,
}: PlaylistCardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const author = playlist.author;

  const isOwnPlaylist = Boolean(user && author && author.id === user.id);

  const coverStyle = playlist.cover_url
    ? {
        backgroundImage: `url(http://localhost:4000${playlist.cover_url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  return (
    <div
      className="mixtape-card profile-playlist-card"
      onClick={() => navigate(`/playlists/${playlist.id}`)}
    >
      {/* COVER */}
      <div className="profile-playlist-card__media">
        <div
          className={`profile-playlist-card__cover ${
            !playlist.cover_url ? "profile-playlist-card__cover--fallback" : ""
          }`}
          style={coverStyle}
        />
      </div>

      {/* TITLE */}
      <h4 className="profile-playlist-card__title">{playlist.title}</h4>

      {/* META */}
      <div className="profile-playlist-card__meta">
        {playlist.genres.length > 0 && <span>{playlist.genres[0]}</span>}
        {playlist.tags.length > 0 && <span>• {playlist.tags[0]}</span>}
        <span>• {playlist.tracks_count} треків</span>
      </div>

      {/* FOOTER */}
      <div className="profile-playlist-card__footer">
        <div className="profile-playlist-card__status">
          {/* 👤 АВТОР або СТАТУС */}
          {showAuthor && author && !isOwnPlaylist ? (
            <button
              className="profile-playlist-card__author"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/users/${author.id}`);
              }}
            >
              {author.first_name} {author.last_name}
            </button>
          ) : (
            <span>{playlist.is_public ? "Публічний" : "Приватний"}</span>
          )}

          {/* ❤️ ЛАЙКИ */}
          {playlist.is_public && (
            <span className="profile-playlist-card__likes">
              ❤ {playlist.likes_count}
            </span>
          )}

          {/* 🔥 ПРОСЛУХОВУВАННЯ — ЗАВЖДИ */}
          {playlist.plays_count > 0 && (
            <span className="profile-playlist-card__plays">
              🔥 {playlist.plays_count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
