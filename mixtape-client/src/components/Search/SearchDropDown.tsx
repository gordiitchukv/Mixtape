import type { SearchResult } from "../../types/search";
import SearchItem from "./SearchItem";

type Props = {
  results: SearchResult[];
  loading: boolean;
  onClose: () => void;
};

export default function SearchDropdown({ results, loading, onClose }: Props) {
  if (loading) {
    return <div className="dropdown">Пошук…</div>;
  }

  if (!results.length) {
    return <div className="dropdown">Нічого не знайдено</div>;
  }

  const playlists = results.filter((r) => r.type === "playlist");
  const tracks = results.filter((r) => r.type === "track");

  return (
    <div className="dropdown">
      {playlists.length > 0 && (
        <>
          <div className="dropdownSection">Плейлисти</div>
          {playlists.map((item) => (
            <SearchItem
              key={`playlist-${item.id}`}
              item={item}
              onSelect={onClose}
            />
          ))}
        </>
      )}

      {tracks.length > 0 && (
        <>
          <div className="dropdownSection">Треки</div>
          {tracks.map((item) => (
            <SearchItem
              key={`track-${item.id}`}
              item={item}
              onSelect={onClose}
            />
          ))}
        </>
      )}
    </div>
  );
}
