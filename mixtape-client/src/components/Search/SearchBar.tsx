import { useEffect, useRef, useState } from "react";
import type { SearchResult } from "../../types/search";
import { search } from "../../api/search";
import SearchDropdown from "./SearchDropDown";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();

    if (!q) {
      setResults([]);
      setOpen(false);
      return;
    }

    let cancelled = false;

    async function run() {
      try {
        setLoading(true);

        const res = await search(q);

        if (!cancelled) {
          setResults(res.data);
          setOpen(true);
        }
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    run();

    return () => {
      cancelled = true;
    };
  }, [query]);

  // закриття dropdown по кліку ззовні
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="search" ref={wrapperRef}>
      <input
        type="text"
        placeholder="Пошук плейлистів або треків…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoComplete="off"
        onFocus={() => {
          if (results.length) setOpen(true);
        }}
      />

      {open && (
        <SearchDropdown
          results={results}
          loading={loading}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
