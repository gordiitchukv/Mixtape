import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { playlistApi } from "../api/playlists";
import type { PlaylistFull } from "../types/playlist";

import { useAuth } from "../hooks/useAuth";
import { usePlayer } from "../hooks/usePlayer";

import PlaylistSidebar from "../components/Playlist/PlaylistSidebar";
import PlaylistTracks from "../components/Playlist/PlaylistTracks";

export default function PlaylistView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const player = usePlayer();

  const [playlist, setPlaylist] = useState<PlaylistFull | null>(null);
  const [loading, setLoading] = useState(true);

  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const isCurrentPlaylist = player.currentPlaylistId === playlist?.id;

  useEffect(() => {
    if (!id) return;

    const playlistId = id;

    async function loadPlaylist() {
      setLoading(true);
      try {
        const data = await playlistApi.getById(playlistId);
        setPlaylist(data);
        setLikesCount(data.likes_count);
      } finally {
        setLoading(false);
      }
    }

    loadPlaylist();
  }, [id]);

  useEffect(() => {
    if (!id || !user) {
      setLiked(false);
      return;
    }

    playlistApi
      .liked(id)
      .then(setLiked)
      .catch(() => setLiked(false));
  }, [id, user]);

  if (loading) {
    return <p style={{ padding: "2rem" }}>Завантаження…</p>;
  }

  if (!playlist) {
    return <p style={{ padding: "2rem" }}>Плейлист не знайдено</p>;
  }

  /* ---------------- OWNER ---------------- */
  const isOwner = Boolean(
    user && playlist.author && user.id === playlist.author.id
  );

  /* ---------------- DELETE ---------------- */
  async function handleDelete() {
    if (!playlist) return;
    const ok = window.confirm(
      "Ви впевнені, що хочете видалити плейлист? Цю дію не можна скасувати."
    );
    if (!ok) return;

    try {
      await playlistApi.remove(playlist.id);
      alert("Плейлист видалено");
      navigate("/profile");
    } catch (err) {
      console.error(err);
      alert("Не вдалося видалити плейлист");
    }
  }

  /* ---------------- LIKE / UNLIKE ---------------- */
  async function handleLikeToggle() {
    if (!user) {
      alert("Увійдіть в акаунт");
      return;
    }
    if (!playlist) return;

    try {
      if (liked) {
        setLiked(false);
        setLikesCount((c) => Math.max(0, c - 1));
        await playlistApi.unlike(playlist.id);
      } else {
        setLiked(true);
        setLikesCount((c) => c + 1);
        await playlistApi.like(playlist.id);
      }
    } catch (err) {
      console.error(err);
      alert("Не вдалося змінити стан збереження");
    }
  }

  /* ---------------- PLAY LOGIC ---------------- */
  function handlePlayPlaylist() {
    if (!playlist || playlist.tracks.length === 0) return;

    const tracks = playlist.tracks.map((t) => t.track);

    const isSamePlaylist = player.currentPlaylistId === playlist.id;

    // ▶ якщо це ТЕ САМЕ і зараз грає — ставимо паузу
    if (isSamePlaylist && player.isPlaying) {
      player.toggle();
      return;
    }

    // ▶ якщо це ТЕ САМЕ, але на паузі — продовжуємо
    if (isSamePlaylist && !player.isPlaying) {
      player.toggle();
      return;
    }

    // ▶ інакше — це новий плейлист → запускаємо
    player.setCurrentPlaylistTitle(playlist.title);
    player.setCurrentPlaylistId(playlist.id);
    player.play(tracks[0], tracks);
  }

  function handlePlayTrack(index: number) {
    if (!playlist) return;

    const tracks = playlist.tracks.map((t) => t.track);

    player.setCurrentPlaylistTitle(playlist.title);
    player.setCurrentPlaylistId(playlist.id);

    // ❗ ТІЛЬКИ запуск треку
    player.play(tracks[index], tracks);
  }

  return (
    <div className="mixtape-view">
      <PlaylistSidebar
        playlist={{ ...playlist, likes_count: likesCount }}
        isOwner={isOwner}
        liked={liked}
        isPlaying={player.isPlaying}
        isCurrent={isCurrentPlaylist}
        onLike={handleLikeToggle}
        onEdit={() => navigate(`/playlists/${playlist.id}/edit`)}
        onDelete={handleDelete}
        onPlay={handlePlayPlaylist}
      />

      <div className="mixtape-view__content">
        <h2>Треки</h2>
        <PlaylistTracks
          tracks={playlist.tracks}
          onPlayIndex={handlePlayTrack}
        />
      </div>
    </div>
  );
}
