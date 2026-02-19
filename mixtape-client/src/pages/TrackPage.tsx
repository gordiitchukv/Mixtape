import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import TrackInfoCard from "../components/Track/TrackInfoCard";
import TrackPlaylists from "../components/Track/TrackPlaylists";

import { getTrack } from "../api/tracks";
import type { Track } from "../types/track";

export default function TrackPage() {
  const { id } = useParams<{ id: string }>();

  const [track, setTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const trackId = id;
    let cancelled = false;

    async function load() {
      try {
        const res = await getTrack(trackId);
        if (!cancelled) {
          setTrack(res.data.track);
        }
      } catch (err) {
        console.error("Failed to load track:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <div className="container">Завантаження…</div>;
  if (!track) return <div className="container">Трек не знайдено</div>;

  return (
    <div className="mixtape-view">
      <TrackInfoCard track={track} />

      <section className="-view__content">
        <TrackPlaylists trackId={track.id} />
      </section>
    </div>
  );
}
