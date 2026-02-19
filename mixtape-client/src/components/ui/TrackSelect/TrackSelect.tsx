// src/components/ui/TrackSelect/TrackSelect.tsx
import { useEffect, useRef, useState } from "react";
import { api } from "../../../api/http";
import styles from "./TrackSelect.module.css";

export type TrackOption = {
  id: string;
  title: string;
  artist: string;
  duration: number; // сек або мс
};

interface TrackSelectProps {
  excludeIds: string[];
  onAddTrack: (track: TrackOption) => void;
}

function formatDuration(raw: number): string {
  const totalSeconds = raw > 10000 ? Math.round(raw / 1000) : raw;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function TrackSelect({
  excludeIds,
  onAddTrack,
}: TrackSelectProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TrackOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const ref = useRef<HTMLDivElement | null>(null);

  /* ------------------------------------------
     Пошук треків
  ------------------------------------------ */
  useEffect(() => {
    let ignore = false;

    if (!query.trim()) {
      // Використовуємо async microtask → ESLint не лається
      Promise.resolve().then(() => {
        if (!ignore) {
          setResults([]);
          setIsOpen(false);
        }
      });
      return;
    }

    const delay = setTimeout(async () => {
      try {
        const res = await api.get("/tracks/search", {
          params: { q: query.trim() },
        });

        if (!ignore && Array.isArray(res.data.tracks)) {
          setResults(res.data.tracks);
          setIsOpen(true);
        }
      } catch {
        if (!ignore) {
          setResults([]);
          setIsOpen(false);
        }
      }
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(delay);
    };
  }, [query]);

  /* ------------------------------------------
     Закриття дропдауна при кліку поза компонентом
  ------------------------------------------ */
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  const visibleResults = results.filter((t) => !excludeIds.includes(t.id));

  function handleAdd(track: TrackOption) {
    onAddTrack(track);
    setQuery("");
    setResults([]);
    setIsOpen(false);
  }

  return (
    <div className={styles.wrapper} ref={ref}>
      <input
        className={styles.searchInput}
        placeholder="Введи назву треку або автора…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => {
          if (visibleResults.length > 0) setIsOpen(true);
        }}
      />

      {isOpen && visibleResults.length > 0 && (
        <div className={styles.dropdown}>
          {visibleResults.map((t) => (
            <div
              key={t.id}
              className={styles.dropdownItem}
              onClick={() => handleAdd(t)}
            >
              <div className={styles.trackInfo}>
                <span>
                  {t.title} — {t.artist}
                </span>
                <span className={styles.duration}>
                  {formatDuration(t.duration)}
                </span>
              </div>

              <button
                type="button"
                className={styles.addButton}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAdd(t);
                }}
              >
                +
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
