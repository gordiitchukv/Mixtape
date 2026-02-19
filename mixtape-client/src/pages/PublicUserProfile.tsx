import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { usersApi } from "../api/user";
import type { PublicUser } from "../types/user";
import type { PlaylistPreview } from "../types/playlist";

import ProfilePlaylistSection from "../components/Profile/ProfilePlaylistSection";
import PublicUserCard from "../components/Profile/PublicUserCard";

export default function PublicUserProfile() {
  const { id } = useParams<{ id: string }>();

  const [user, setUser] = useState<PublicUser | null>(null);
  const [playlists, setPlaylists] = useState<PlaylistPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const userId = id;

    async function load() {
      try {
        const [userData, playlistsData] = await Promise.all([
          usersApi.getById(userId),
          usersApi.getPublicPlaylists(userId),
        ]);

        setUser(userData);
        setPlaylists(playlistsData);
      } catch (err) {
        console.error("Не вдалося завантажити профіль користувача", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [id]);

  if (loading) return <p>Завантаження…</p>;
  if (!user) return <p>Користувача не знайдено</p>;

  const playlistsCount = playlists.length;

  const totalTracks = playlists.reduce((sum, p) => sum + p.tracks_count, 0);

  return (
    <div className="profile">
      <PublicUserCard
        user={user}
        playlistsCount={playlistsCount}
        totalTracks={totalTracks}
      />

      <div className="profile__content">
        <ProfilePlaylistSection
          title="Плейлисти користувача"
          playlists={playlists}
          showAuthor={false}
        />
      </div>
    </div>
  );
}
