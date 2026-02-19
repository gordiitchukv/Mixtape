import { useNavigate } from "react-router-dom";
import { formatDurationClock } from "../../utils/formatDurationClock";
import type { PlaylistTrack } from "../../types/playlist";
import { usePlayer } from "../../hooks/usePlayer";

type Props = {
  track: PlaylistTrack;
  index: number;
  isActive?: boolean;
  onClick: () => void;
};

export default function PlaylistTrackRow({ track, index, onClick }: Props) {
  const player = usePlayer();
  const navigate = useNavigate();

  const isActive = player.currentTrack?.id === track.track.id;
  const isPlaying = isActive && player.isPlaying;

  const handleClick = () => {
    if (isActive) {
      player.toggle();
    } else {
      onClick(); // 🔥 ТІЛЬКИ ПРОКИДАЄМО
    }
  };

  return (
    <div
      className={`playlist-track-row ${
        isActive ? "playlist-track-row--active" : ""
      }`}
      onClick={handleClick}
    >
      <span className="playlist-track-row__index">
        {isPlaying ? "▶" : index + 1}
      </span>

      <div className="playlist-track-row__info">
        <p
          className="playlist-track-row__title track-link"
          onClick={(e) => {
            e.stopPropagation(); // 🔥 щоб не запускати play
            navigate(`/tracks/${track.track.id}`);
          }}
        >
          {track.track.title}
        </p>
        <p className="playlist-track-row__artist">{track.track.artist}</p>
      </div>

      <span className="playlist-track-row__duration">
        {formatDurationClock(track.track.duration / 1000)}
      </span>
    </div>
  );
}
