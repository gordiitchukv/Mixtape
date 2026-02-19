import { useNavigate } from "react-router-dom";
import { playlistApi } from "../api/playlists";
import PlaylistForm from "../components/Playlist/PlaylistForm";

export default function CreatePlaylist() {
  const navigate = useNavigate();

  return (
    <PlaylistForm
      heading="Новий плейлист"
      submitLabel="Зберегти плейлист"
      initial={{
        title: "",
        description: "",
        genres: [],
        tags: [],
        isPublic: true,
        coverFile: null,
        tracks: [],
      }}
      onSubmit={async (data) => {
        const formData = new FormData();

        formData.append("title", data.title);
        formData.append("description", data.description);
        formData.append("is_public", String(data.isPublic));
        formData.append("genres", JSON.stringify(data.genres));
        formData.append("tags", JSON.stringify(data.tags));
        formData.append(
          "tracks",
          JSON.stringify(
            data.tracks.map((t, i) => ({ id: t.id, position: i + 1 }))
          )
        );

        if (data.coverFile) formData.append("cover", data.coverFile);

        await playlistApi.create(formData);
        navigate("/profile");
      }}
      onCancel={() => navigate(-1)}
    />
  );
}
