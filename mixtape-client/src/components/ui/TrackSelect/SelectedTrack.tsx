import styles from "./TrackSelect.module.css";
import type { TrackOption } from "./TrackSelect";
import SortableList from "../../dnd/SortableList";

interface Props {
  tracks: TrackOption[];
  onRemove: (id: string) => void;
  onReorder: (newOrder: TrackOption[]) => void;
}

function formatDuration(raw: number): string {
  const sec = raw > 10000 ? Math.round(raw / 1000) : raw;
  return `${Math.floor(sec / 60)}:${(sec % 60).toString().padStart(2, "0")}`;
}

export default function SelectedTrack({ tracks, onRemove, onReorder }: Props) {
  if (tracks.length === 0) return null;

  return (
    <div className={styles.selectedList}>
      <SortableList
        items={tracks}
        getId={(t) => t.id}
        onReorder={onReorder}
        renderItem={(t, index) => (
          <div className={styles.selectedItem}>
            <div>
              <span style={{ marginRight: 8 }}>{index + 1}.</span>
              {t.title} — {t.artist}
            </div>

            <div className={styles.selectedRight}>
              <span className={styles.duration}>
                {formatDuration(t.duration)}
              </span>
              <button
                type="button"
                className={styles.removeButton}
                onClick={() => onRemove(t.id)}
              >
                ×
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
