import type { Track } from "../../types/track";
import { formatDurationClock } from "../../utils/formatDurationClock";
import { usePlayer } from "../../hooks/usePlayer";

type Props = {
  track: Track;
};

export default function TrackInfoCard({ track }: Props) {
  const player = usePlayer();

  const isActive = player.currentTrack?.id === track.id;
  const isPlaying = isActive && player.isPlaying;

  const handlePlay = () => {
    if (isActive) {
      player.toggle();
    } else {
      player.play(track);
    }
  };

  return (
    <aside className="mixtape-view__panel">
      {/* COVER */}
      <div className="mixtape-view__cover" />

      {/* TITLE */}
      <h2 className="mixtape-view__title">{track.title}</h2>

      {/* ARTIST */}
      <p className="mixtape-view__author">{track.artist}</p>

      {/* META */}
      <div className="mixtape-view__metarow">
        <span>• {formatDurationClock(track.duration / 1000)}</span>
      </div>

      {/* ACTIONS */}
      <div className="mixtape-view__actions">
        <button className="btn btn--primary" onClick={handlePlay}>
          {isPlaying ? "⏸ Пауза" : "▶ Слухати"}
        </button>
      </div>
    </aside>
  );
}
