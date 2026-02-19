import { useEffect, useState } from "react";
import ProfilePlaylistSection from "../Profile/ProfilePlaylistSection";
import { getTrackPlaylists } from "../../api/tracks";
import type { PlaylistPreview } from "../../types/playlist";

type Props = {
  trackId: string;
};

export default function TrackPlaylists({ trackId }: Props) {
  const [playlists, setPlaylists] = useState<PlaylistPreview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await getTrackPlaylists(trackId);

        if (!cancelled) {
          setPlaylists(res.data.playlists);
        }
      } catch (err) {
        console.error("Failed to load track playlists:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [trackId]);

  if (loading) {
    return (
      <section className="profile-playlists">
        <div className="profile-section__header">
          <h3 className="profile-section__title">У плейлистах</h3>
        </div>
        <p className="profile-empty__title">Завантаження…</p>
      </section>
    );
  }

  return (
    <ProfilePlaylistSection
      title="У плейлистах"
      playlists={playlists}
      showAuthor={true}
    />
  );
}
