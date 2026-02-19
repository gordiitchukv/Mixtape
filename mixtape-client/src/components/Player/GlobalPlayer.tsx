import { useNavigate } from "react-router-dom";

import { usePlayer } from "../../hooks/usePlayer";
import { formatDurationClock } from "../../utils/formatDurationClock";

export default function GlobalPlayer() {
  const p = usePlayer();
  const navigate = useNavigate();

  const track = p.currentTrack;
  if (!track) return null;

  return (
    <div className="global-player">
      {/* LEFT */}
      <div className="global-player__left">
        <div className="global-player__cover" />
        <div className="global-player__meta">
          {p.currentPlaylistTitle && (
            <p
              className="global-player__playlist track-link subtle"
              onClick={() => navigate(`/playlists/${p.currentPlaylistId}`)}
            >
              Грає з: "{p.currentPlaylistTitle}"
            </p>
          )}
          <p
            className="global-player__title track-link"
            onClick={() => navigate(`/tracks/${track.id}`)}
          >
            {track.title}
          </p>
          <p className="global-player__artist">{track.artist}</p>
        </div>
      </div>

      {/* CENTER */}
      <div className="global-player__center">
        <div className="global-player__buttons">
          {/* SHUFFLE */}
          <button
            type="button"
            className={p.shuffle ? "active" : ""}
            onClick={p.toggleShuffle}
          >
            ⇄
          </button>

          <button type="button" onClick={p.prev}>
            ⏮
          </button>

          <button type="button" className="primary" onClick={p.toggle}>
            <span className={p.isPlaying ? "icon-pause" : "icon-play"}>
              {p.isPlaying ? "⏸" : "▶"}
            </span>
          </button>

          <button type="button" onClick={p.next}>
            ⏭
          </button>

          <button
            type="button"
            className={`repeat-btn ${p.repeat !== "off" ? "active" : ""}`}
            onClick={p.toggleRepeat}
            title={
              p.repeat === "one"
                ? "Repeat one"
                : p.repeat === "all"
                ? "Repeat all"
                : "Repeat off"
            }
          >
            {p.repeat === "one" ? "⟳¹" : "⟳"}
          </button>
        </div>

        {/* PROGRESS */}
        <div className="global-player__progress">
          <span>{formatDurationClock(p.currentTime)}</span>

          <input
            className="range-progress"
            type="range"
            min={0}
            max={p.duration || 0}
            value={p.currentTime}
            onChange={(e) => p.seek(Number(e.target.value))}
            style={{
              background: `linear-gradient(
      to right,
      var(--accent1) 0%,
      var(--accent2) ${p.duration ? (p.currentTime / p.duration) * 100 : 0}%,
      rgba(255,255,255,0.2) ${
        p.duration ? (p.currentTime / p.duration) * 100 : 0
      }%,
      rgba(255,255,255,0.2) 100%
    )`,
            }}
          />

          <span>{formatDurationClock(p.duration)}</span>
        </div>
      </div>

      {/* RIGHT */}
      <div className="global-player__right">
        🔊
        <input
          className="range-volume"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={p.volume}
          onChange={(e) => p.setVolume(Number(e.target.value))}
        />
      </div>
    </div>
  );
}
