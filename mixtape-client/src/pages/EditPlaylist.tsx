import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { playlistApi } from "../api/playlists";
import PlaylistForm, {
  type PlaylistFormData,
} from "../components/Playlist/PlaylistForm";

import type { TrackOption } from "../components/ui/TrackSelect/TrackSelect";

export default function EditPlaylist() {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();

  // ✅ тут id може бути undefined, тому робимо нормальну змінну
  const playlistId = params.id;

  const [initial, setInitial] = useState<PlaylistFormData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ✅ хуки вже викликані, тому тут можна робити ранній вихід
    if (!playlistId) {
      setLoading(false);
      return;
    }

    const id = playlistId;

    async function load() {
      try {
        const playlist = await playlistApi.getForEdit(id);

        const mapped: PlaylistFormData = {
          title: playlist.title,
          description: playlist.description ?? "",
          genres: playlist.genres,
          tags: playlist.tags,
          isPublic: playlist.is_public,
          coverFile: null,
          tracks: playlist.tracks.map(
            (t): TrackOption => ({
              id: t.track.id,
              title: t.track.title,
              artist: t.track.artist,
              duration: t.track.duration,
            })
          ),
        };

        setInitial(mapped);
      } catch (err) {
        console.error(err);
        alert("Не вдалося завантажити плейлист");
        navigate(-1);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [playlistId, navigate]);

  async function handleSubmit(data: PlaylistFormData) {
    if (!playlistId) return;

    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("is_public", String(data.isPublic));
    formData.append("genres", JSON.stringify(data.genres));
    formData.append("tags", JSON.stringify(data.tags));

    formData.append(
      "tracks",
      JSON.stringify(
        data.tracks.map((t, index) => ({
          id: t.id,
          position: index + 1,
        }))
      )
    );

    if (data.coverFile) {
      formData.append("cover", data.coverFile);
    }

    try {
      // ⚠️ нижче треба додати update в playlistApi (я покажу як)
      await playlistApi.update(playlistId, formData);

      alert("Плейлист оновлено");
      navigate(`/playlists/${playlistId}`);
    } catch (err) {
      console.error(err);
      alert("Помилка оновлення плейлиста");
    }
  }

  if (!playlistId) {
    return <p style={{ padding: "2rem" }}>Некоректний URL</p>;
  }

  if (loading) {
    return <p style={{ padding: "2rem" }}>Завантаження…</p>;
  }

  if (!initial) {
    return <p style={{ padding: "2rem" }}>Плейлист не знайдено</p>;
  }

  return (
    <PlaylistForm
      heading="Редагування плейлиста"
      submitLabel="Зберегти зміни"
      initial={initial}
      onSubmit={handleSubmit}
      onCancel={() => navigate(-1)}
    />
  );
}
