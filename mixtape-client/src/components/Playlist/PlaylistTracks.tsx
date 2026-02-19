import PlaylistTrackRow from "./PlaylistTrackRow";
import type { PlaylistTrack } from "../../types/playlist";

type Props = {
  tracks: PlaylistTrack[];
  onPlayIndex: (index: number) => void;
};

export default function PlaylistTracks({ tracks, onPlayIndex }: Props) {
  if (!tracks.length) {
    return <p className="muted">У плейлисті поки немає треків</p>;
  }

  return (
    <div className="playlist-tracks">
      {tracks.map((t, index) => (
        <PlaylistTrackRow
          key={t.track.id}
          track={t}
          index={index}
          onClick={() => onPlayIndex(index)}
        />
      ))}
    </div>
  );
}
