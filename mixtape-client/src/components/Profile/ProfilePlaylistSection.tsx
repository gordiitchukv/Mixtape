import { useEffect, useState } from "react";
import ProfilePlaylistCard from "./ProfilePlaylistCard";
import type { PlaylistPreview } from "../../types/playlist";
/* ----------------------------------
   HOOK: isMobile
---------------------------------- */

function useIsMobile(breakpoint = 640) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= breakpoint);

    check(); // одразу при монтуванні
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isMobile;
}

/* ----------------------------------
   TYPES
---------------------------------- */

type Props = {
  title: string;
  description?: string;
  playlists: PlaylistPreview[];
  showAuthor?: boolean;

  initialCountOverride?: number;
};

/* ----------------------------------
   COMPONENT
---------------------------------- */

export default function ProfilePlaylistSection({
  title,
  playlists,
  showAuthor,
  initialCountOverride,
  description,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const isMobile = useIsMobile(640);

  const initialCount = initialCountOverride ?? (isMobile ? 4 : 3);

  // EMPTY STATE
  if (!playlists.length) {
    return (
      <section className="profile-playlists">
        <div className="profile-section__header">
          <h3 className="profile-section__title">{title}</h3>
        </div>

        {description && (
          <p className="profile-section__description">{description}</p>
        )}

        <div className="profile-empty">
          <p className="profile-empty__title">У вас ще немає плейлистів</p>
        </div>
      </section>
    );
  }

  const visiblePlaylists = expanded
    ? playlists
    : playlists.slice(0, initialCount);

  return (
    <section className="profile-playlists">
      <div className="profile-section__header">
        <h3 className="profile-section__title">{title}</h3>
      </div>
      {description && (
        <p className="profile-section__description">{description}</p>
      )}
      <div className="mixtape-grid ">
        {visiblePlaylists.map((playlist) => (
          <ProfilePlaylistCard
            key={playlist.id}
            playlist={playlist}
            showAuthor={showAuthor}
          />
        ))}
      </div>

      {playlists.length > initialCount && (
        <div style={{ marginTop: "0.3rem" }}>
          <button
            className="btn btn--ghost btn--sm"
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "Згорнути ▲" : "Показати ще ▼"}
          </button>
        </div>
      )}
    </section>
  );
}
