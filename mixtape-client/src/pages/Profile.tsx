import { useEffect, useState } from "react";

import ProfilePlaylistSection from "../components/Profile/ProfilePlaylistSection";
import ProfileUserCard from "../components/Profile/ProfileUserCard";

import { profileApi } from "../api/profile";
import { playlistApi } from "../api/playlists";

import type { PlaylistPreview } from "../types/playlist";

export default function Profile() {
  const [playlists, setPlaylists] = useState<PlaylistPreview[]>([]);
  const [likedPlaylists, setLikedPlaylists] = useState<PlaylistPreview[]>([]);
  const [likedCount, setLikedCount] = useState(0);

  // 1) мої плейлисти + стати профілю
  useEffect(() => {
    async function loadProfile() {
      try {
        const my = await playlistApi.my();
        setPlaylists(my);
      } catch (err) {
        console.error("Не вдалося завантажити мої плейлисти", err);
      }

      try {
        const stats = await profileApi.getStats();
        setLikedCount(stats.likedCount);
      } catch (err) {
        console.error("Не вдалося завантажити статистику профілю", err);
      }
    }

    loadProfile();
  }, []);

  // 2) вподобані плейлисти (для секції)
  useEffect(() => {
    async function loadLiked() {
      try {
        const data = await playlistApi.likedPlaylists();
        setLikedPlaylists(data);
      } catch (err) {
        console.error("Не вдалося завантажити вподобані плейлисти", err);
      }
    }

    loadLiked();
  }, []);

  const totalTracks = playlists.reduce((sum, p) => sum + p.tracks_count, 0);

  return (
    <div className="profile">
      <ProfileUserCard
        playlistsCount={playlists.length}
        likedCount={likedCount}
        totalTracks={totalTracks}
      />

      <div className="profile__content">
        <ProfilePlaylistSection title="Мої плейлисти" playlists={playlists} />

        <ProfilePlaylistSection
          title="Вподобані плейлисти"
          playlists={likedPlaylists}
          showAuthor
        />
      </div>
    </div>
  );
}
