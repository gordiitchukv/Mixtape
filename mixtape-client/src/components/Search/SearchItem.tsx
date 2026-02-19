import { useNavigate } from "react-router-dom";
import type { SearchResult } from "../../types/search";

type Props = {
  item: SearchResult;
  onSelect: () => void;
};

export default function SearchItem({ item, onSelect }: Props) {
  const navigate = useNavigate();

  function handleClick() {
    if (item.type === "playlist") {
      navigate(`/playlists/${item.id}`);
    } else {
      navigate(`/tracks/${item.id}`);
    }
    onSelect();
  }

  return (
    <div className="dropdownItem" onClick={handleClick}>
      <div style={{ fontWeight: 500 }}>{item.title}</div>

      {item.type === "track" && (
        <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
          {item.subtitle}
        </div>
      )}
    </div>
  );
}
