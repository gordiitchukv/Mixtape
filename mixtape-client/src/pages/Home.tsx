import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { playlistApi } from "../api/playlists";
import type { PlaylistPreview } from "../types/playlist";

import ProfilePlaylistSection from "../components/Profile/ProfilePlaylistSection";

export default function Home() {
  // 🔹 УСІ хуки — спочатку
  const { user, loading } = useAuth();
  const location = useLocation();

  const [recentlyPlayed, setRecentlyPlayed] = useState<PlaylistPreview[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const [popular, setPopular] = useState<PlaylistPreview[]>([]);
  const [loadingPopular, setLoadingPopular] = useState(true);

  const [newPlaylists, setNewPlaylists] = useState<PlaylistPreview[]>([]);
  const [loadingNew, setLoadingNew] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoadingRecent(false);
      return;
    }
    let cancelled = false;

    async function loadRecentlyPlayed() {
      try {
        const data = await playlistApi.recentlyPlayed();
        if (!cancelled) {
          setRecentlyPlayed(data);
        }
      } catch (err) {
        console.error("Failed to load recently played", err);
      } finally {
        if (!cancelled) setLoadingRecent(false);
      }
    }

    loadRecentlyPlayed();

    return () => {
      cancelled = true;
    };
  }, [location.pathname, user]);

  useEffect(() => {
    let cancelled = false;

    async function loadPopular() {
      try {
        const data = await playlistApi.popular();
        if (!cancelled) setPopular(data);
      } catch (e) {
        console.error("Failed to load popular playlists", e);
      } finally {
        if (!cancelled) setLoadingPopular(false);
      }
    }

    loadPopular();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadNewPlaylists() {
      try {
        const data = await playlistApi.new();
        if (!cancelled) {
          setNewPlaylists(data);
        }
      } catch (err) {
        console.error("Failed to load new playlists", err);
      } finally {
        if (!cancelled) setLoadingNew(false);
      }
    }

    loadNewPlaylists();

    return () => {
      cancelled = true;
    };
  }, []);

  // 🔹 А ТІЛЬКИ ТЕПЕР — умовний return
  if (loading) {
    return (
      <p style={{ padding: "2rem", textAlign: "center" }}>Завантаження...</p>
    );
  }

  return (
    <div>
      <h1 style={{ marginBottom: "1rem" }}>
        {user ? `Привіт, ${user.first_name} 👋` : "Ласкаво просимо!"}
      </h1>

      <p className="card__subtitle" style={{ marginBottom: "2rem" }}>
        {user
          ? "Готовий створювати нові мікстейли?"
          : "Відкрий для себе музику та плейлисти від спільноти!"}
      </p>

      <div className="profile__content">
        {/* 🔥 Recently Played */}
        {!loadingRecent && recentlyPlayed.length > 0 && (
          <ProfilePlaylistSection
            title="Недавно відтворені"
            description="Плейлисти, які ви слухали останнім часом"
            playlists={recentlyPlayed}
            showAuthor={true}
            initialCountOverride={4}
          />
        )}

        {/* 🔜 Наступні секції */}
        {!loadingPopular && popular.length > 0 && (
          <ProfilePlaylistSection
            title="Популярні"
            description="Плейлисти, які зараз слухають найчастіше"
            playlists={popular}
            showAuthor={true}
            initialCountOverride={4}
          />
        )}

        {!loadingNew && newPlaylists.length > 0 && (
          <ProfilePlaylistSection
            title="Новинки"
            description="Свіжі плейлисти від користувачів"
            playlists={newPlaylists}
            showAuthor={true}
            initialCountOverride={4}
          />
        )}
      </div>
    </div>
  );
}
