import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { PlaylistFull } from "../../types/playlist";
import { formatDuration } from "../../utils/formatDuration";

type Props = {
  playlist: PlaylistFull;
  isOwner: boolean;
  liked?: boolean;
  isPlaying?: boolean; // 👈 ДОДАЛИ
  isCurrent?: boolean;
  onEdit?: () => void;
  onLike?: () => void;
  onDelete?: () => void;
  onPlay?: () => void;
};

export default function PlaylistSidebar({
  playlist,
  isOwner,
  liked = false,
  isPlaying = false,
  isCurrent = false,
  onEdit,
  onLike,
  onDelete,
  onPlay,
}: Props) {
  const navigate = useNavigate();
  const duration = formatDuration(playlist.total_duration_ms);
  const tracksCount = playlist.tracks.length;
  const author = playlist.author;

  const [pulse, setPulse] = useState(false);

  return (
    <aside className="mixtape-view__panel">
      {/* COVER */}
      <div
        className="mixtape-view__cover"
        style={
          playlist.cover_url
            ? {
                backgroundImage: `url(http://localhost:4000${playlist.cover_url})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      />

      {/* TITLE */}
      <h2 className="mixtape-view__title">{playlist.title}</h2>

      {/* AUTHOR — тільки для чужого */}
      {isOwner === false && author && (
        <p className="mixtape-view__author">
          Автор:{" "}
          <span
            className="mixtape-view__author-link"
            onClick={() => navigate(`/users/${author.id}`)}
            role="link"
            tabIndex={0}
          >
            {author.first_name} {author.last_name}
          </span>
        </p>
      )}

      {/* GENRES */}
      {playlist.genres.length > 0 && (
        <p className="mixtape-view__tags">{playlist.genres.join(" • ")}</p>
      )}

      {/* TAGS */}
      {playlist.tags.length > 0 && (
        <p className="mixtape-view__tags">#{playlist.tags.join(" #")}</p>
      )}

      {/* META */}
      <div className="mixtape-view__metarow">
        <span
          className={`badge ${
            playlist.is_public ? "badge--public" : "badge--private"
          }`}
        >
          {playlist.is_public ? "Публічний" : "Приватний"}
        </span>

        {playlist.is_public && (
          <span className="mixtape-view__likes">❤ {playlist.likes_count}</span>
        )}

        {playlist.is_public && typeof playlist.plays_count === "number" && (
          <span className="mixtape-view__plays">🔥 {playlist.plays_count}</span>
        )}

        <span>• {tracksCount} треків •</span>
        <span>{duration}</span>
      </div>

      {/* ACTIONS */}
      <div className="mixtape-view__actions">
        <button className="btn btn--primary" onClick={onPlay}>
          {isCurrent ? (isPlaying ? "⏸ Пауза" : "▶ Слухати") : "▶ Слухати"}
        </button>

        {isOwner ? (
          onEdit && (
            <button className="btn btn--ghost" onClick={onEdit}>
              Редагувати
            </button>
          )
        ) : (
          <button
            className={`btn btn--like
              ${liked ? "btn--like-active" : ""}
              ${pulse ? "btn--like-pulse" : ""}
            `}
            aria-pressed={liked}
            onClick={() => {
              onLike?.();
              setPulse(true);
            }}
            onAnimationEnd={() => setPulse(false)}
          >
            <span className="btn__icon">❤</span>
          </button>
        )}

        {isOwner && (
          <button className="btn btn--danger btn--small" onClick={onDelete}>
            🗑 Видалити
          </button>
        )}
      </div>

      {/* DESCRIPTION */}
      {playlist.description && (
        <p className="mixtape-view__description">{playlist.description}</p>
      )}
    </aside>
  );
}
