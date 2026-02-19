// src/components/ui/GenreSelect/GenreSelect.tsx
import { useState, useEffect, useRef } from "react";
import { api } from "../../../api/http";
import ChipSortableList from "../../dnd/ChipSortableList";
import styles from "./GenreSelect.module.css";

interface Genre {
  id: string;
  name: string;
}

interface GenreSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export default function GenreSelect({ value, onChange }: GenreSelectProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Genre[]>([]);
  const [selected, setSelected] = useState<Genre[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const ref = useRef<HTMLDivElement | null>(null);

  /* ------------------------------------------------
     LOAD SELECTED GENRES — через microtask
  ------------------------------------------------ */
  useEffect(() => {
    let ignore = false;

    async function load() {
      if (value.length === 0) {
        Promise.resolve().then(() => {
          if (!ignore) setSelected([]);
        });
        return;
      }

      try {
        const res = await api.post("/genres/by-ids", { ids: value });

        if (!ignore && Array.isArray(res.data.genres)) {
          const map = new Map<string, Genre>();
          res.data.genres.forEach((g: Genre) => map.set(g.id, g));

          const ordered = value
            .map((id) => map.get(id))
            .filter(Boolean) as Genre[];

          Promise.resolve().then(() => {
            if (!ignore) setSelected(ordered);
          });
        }
      } catch {
        Promise.resolve().then(() => {
          if (!ignore) setSelected([]);
        });
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [value]);

  /* ------------------------------------------------
     SEARCH GENRES
  ------------------------------------------------ */
  useEffect(() => {
    let ignore = false;

    if (!query.trim()) {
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
        const res = await api.get(`/genres/search?q=${query}`);
        if (!ignore) {
          setResults(res.data.genres || []);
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

  /* ------------------------------------------------
     CLICK OUTSIDE — CLOSE DROPDOWN
  ------------------------------------------------ */
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  /* ------------------------------------------------
     ADD GENRE
  ------------------------------------------------ */
  function addGenre(g: Genre) {
    if (!value.includes(g.id)) {
      onChange([...value, g.id]);
      setSelected((prev) => [...prev, g]);
    }
    setQuery("");
    setResults([]);
    setIsOpen(false);
  }

  /* ------------------------------------------------
     REMOVE GENRE
  ------------------------------------------------ */
  function removeGenre(id: string) {
    onChange(value.filter((v) => v !== id));
    setSelected((prev) => prev.filter((g) => g.id !== id));
  }

  /* ------------------------------------------------
     REORDER GENRES (drag’n’drop)
  ------------------------------------------------ */
  function handleReorder(newOrder: Genre[]) {
    setSelected(newOrder);
    onChange(newOrder.map((g) => g.id));
  }

  return (
    <div ref={ref} className={styles.wrapper}>
      <div className={`${styles.inputBox} form__input`}>
        {/* draggable чипси жанрів */}
        <ChipSortableList
          items={selected}
          getId={(g) => g.id}
          onReorder={handleReorder}
          renderItem={(g) => (
            <div className={styles.chip}>
              {g.name}
              <button
                type="button"
                className={styles.removeBtn}
                onClick={() => removeGenre(g.id)}
              >
                ✕
              </button>
            </div>
          )}
        />

        {/* поле вводу жанру */}
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Введіть жанр…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className={styles.dropdown}>
          {results.map((g) => (
            <div
              key={g.id}
              className={styles.dropdownItem}
              onClick={() => addGenre(g)}
            >
              {g.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
