// src/components/ui/TagSelect/TagSelect.tsx
import { useState, useEffect, useRef } from "react";
import { api } from "../../../api/http";
import ChipSortableList from "../../dnd/ChipSortableList";
import styles from "../GenreSelect/GenreSelect.module.css";

interface Tag {
  id: string;
  name: string;
}

interface TagSelectProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export default function TagSelect({ value, onChange }: TagSelectProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Tag[]>([]);
  const [selected, setSelected] = useState<Tag[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const ref = useRef<HTMLDivElement | null>(null);

  /* ------------------------------------------
     LOAD SELECTED TAGS
  ------------------------------------------ */
  useEffect(() => {
    let ignore = false;

    async function load() {
      if (value.length === 0) {
        Promise.resolve().then(() => !ignore && setSelected([]));
        return;
      }

      try {
        const res = await api.post("/tags/by-ids", { ids: value });

        if (!ignore && Array.isArray(res.data.tags)) {
          const map = new Map<string, Tag>();
          res.data.tags.forEach((t: Tag) => map.set(t.id, t));

          const ordered = value
            .map((id) => map.get(id))
            .filter(Boolean) as Tag[];

          Promise.resolve().then(() => !ignore && setSelected(ordered));
        }
      } catch {
        Promise.resolve().then(() => !ignore && setSelected([]));
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [value]);

  /* ------------------------------------------
     SEARCH TAGS
  ------------------------------------------ */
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
        const res = await api.get(`/tags/search?q=${query}`);
        if (!ignore) {
          setResults(res.data.tags || []);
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
     CLOSE DROPDOWN ON OUTSIDE CLICK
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

  /* ------------------------------------------
     ADD TAG
  ------------------------------------------ */
  function addTag(t: Tag) {
    if (!value.includes(t.id)) {
      onChange([...value, t.id]);
      setSelected((prev) => [...prev, t]);
    }
    setQuery("");
    setResults([]);
    setIsOpen(false);
  }

  /* ------------------------------------------
     REMOVE TAG
  ------------------------------------------ */
  function removeTag(id: string) {
    onChange(value.filter((v) => v !== id));
    setSelected((prev) => prev.filter((t) => t.id !== id));
  }

  /* ------------------------------------------
     REORDER TAGS (drag'n'drop)
  ------------------------------------------ */
  function handleReorder(newItems: Tag[]) {
    setSelected(newItems);
    onChange(newItems.map((t) => t.id));
  }

  return (
    <div ref={ref} className={styles.wrapper}>
      <div className={styles.inputBox}>
        {/* draggable список чипсів */}
        <ChipSortableList
          items={selected}
          getId={(t) => t.id}
          onReorder={handleReorder}
          renderItem={(t) => (
            <div className={styles.chip}>
              {t.name}
              <button
                className={styles.removeBtn}
                onClick={() => removeTag(t.id)}
              >
                ✕
              </button>
            </div>
          )}
        />

        <input
          className={styles.searchInput}
          value={query}
          placeholder="Введіть тег…"
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className={styles.dropdown}>
          {results.map((t) => (
            <div
              key={t.id}
              className={styles.dropdownItem}
              onClick={() => addTag(t)}
            >
              {t.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
