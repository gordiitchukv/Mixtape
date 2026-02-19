import ProfilePlaylistSection from "./ProfilePlaylistSection";
import type { PlaylistPreview } from "../../types/playlist";

type Props = {
  title: string;
  playlists: PlaylistPreview[];
};

export default function ProfileLikedPlaylistsSection({ playlists }: Props) {
  return (
    <ProfilePlaylistSection
      title="Вподобані плейлисти"
      playlists={playlists}
      showAuthor
    />
  );
}
