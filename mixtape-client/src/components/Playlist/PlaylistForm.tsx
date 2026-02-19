import { useEffect, useState } from "react";

import GenreSelect from "../ui/GenreSelect/GenreSelect";
import TagSelect from "../ui/TagSelect/TagSelect";
import TrackSelect from "../ui/TrackSelect/TrackSelect";
import SelectedTracks from "../ui/TrackSelect/SelectedTrack";

import type { TrackOption } from "../ui/TrackSelect/TrackSelect";

export type PlaylistFormData = {
  title: string;
  description: string;
  genres: string[];
  tags: string[];
  isPublic: boolean;
  coverFile: File | null;
  tracks: TrackOption[];
};

type Props = {
  initial: PlaylistFormData;
  submitLabel: string;
  heading?: string; // ✅ щоб Create/Edit могли мати різні заголовки
  onSubmit: (data: PlaylistFormData) => void | Promise<void>;
  onCancel: () => void;
};

export default function PlaylistForm({
  initial,
  submitLabel,
  heading,
  onSubmit,
  onCancel,
}: Props) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [genres, setGenres] = useState<string[]>(initial.genres);
  const [tags, setTags] = useState<string[]>(initial.tags);
  const [isPublic, setIsPublic] = useState(initial.isPublic);
  const [coverFile, setCoverFile] = useState<File | null>(initial.coverFile);
  const [tracks, setTracks] = useState<TrackOption[]>(initial.tracks);

  // ✅ КРИТИЧНО ДЛЯ EDIT: якщо initial змінюється після завантаження — оновлюємо форму
  useEffect(() => {
    setTitle(initial.title);
    setDescription(initial.description);
    setGenres(initial.genres);
    setTags(initial.tags);
    setIsPublic(initial.isPublic);
    setCoverFile(initial.coverFile);
    setTracks(initial.tracks);
  }, [initial]);

  function handleAddTrack(track: TrackOption) {
    setTracks((prev) =>
      prev.some((t) => t.id === track.id) ? prev : [...prev, track]
    );
  }

  function handleRemoveTrack(id: string) {
    setTracks((prev) => prev.filter((t) => t.id !== id));
  }

  function handleReorderTracks(newOrder: TrackOption[]) {
    setTracks(newOrder);
  }

  async function submit() {
    if (!title.trim()) {
      alert("Назва плейлиста обов'язкова");
      return;
    }

    await onSubmit({
      title,
      description,
      genres,
      tags,
      isPublic,
      coverFile,
      tracks,
    });
  }

  return (
    <div className="container" style={{ marginTop: "2rem" }}>
      {heading && <h1 style={{ marginBottom: "1.4rem" }}>{heading}</h1>}

      <div className="form-card">
        <div className="form__grid">
          {/* Назва */}
          <div className="form__field">
            <label className="form__label">Назва плейлиста</label>
            <input
              className="form__input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Cozy Coding Night"
            />
          </div>

          {/* Жанри */}
          <div className="form__field">
            <label className="form__label">Жанри</label>
            <GenreSelect value={genres} onChange={setGenres} />
          </div>

          {/* Опис */}
          <div className="form__field form__field--full">
            <label className="form__label">Опис</label>
            <textarea
              className="form__textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Коротко опиши настрій плейлиста…"
            />
          </div>

          {/* Теги */}
          <div className="form__field">
            <label className="form__label">Настрій / теги</label>
            <TagSelect value={tags} onChange={setTags} />
          </div>

          {/* Обкладинка */}
          <div className="form__field">
            <label className="form__label">Обкладинка</label>
            <input
              className="form__input"
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
            />
            <div className="form__hint">
              JPG або PNG, бажано квадратне зображення
            </div>
          </div>
        </div>

        <hr style={{ margin: "1.7rem 0" }} />

        {/* Пошук треків */}
        <div className="form__field form__field--full">
          <label className="form__label">Пошук треків у бібліотеці</label>

          <TrackSelect
            excludeIds={tracks.map((t) => t.id)}
            onAddTrack={handleAddTrack}
          />

          <SelectedTracks
            tracks={tracks}
            onRemove={handleRemoveTrack}
            onReorder={handleReorderTracks}
          />
        </div>

        <hr style={{ margin: "1.6rem 0" }} />

        {/* Приватність */}
        <div className="form__field form__field--full">
          <label className="form__label">Приватність</label>

          <label className="form__inline form__radio">
            <input
              type="radio"
              name="visibility"
              checked={isPublic}
              onChange={() => setIsPublic(true)}
            />
            <span>Публічний (видно всім)</span>
          </label>

          <label className="form__inline form__radio">
            <input
              type="radio"
              name="visibility"
              checked={!isPublic}
              onChange={() => setIsPublic(false)}
            />
            <span>Приватний (тільки для мене)</span>
          </label>
        </div>

        {/* Кнопки */}
        <div className="form__actions">
          <button className="btn btn--primary" onClick={submit}>
            {submitLabel}
          </button>
          <button className="btn btn--ghost" onClick={onCancel}>
            Скасувати
          </button>
        </div>
      </div>
    </div>
  );
}
