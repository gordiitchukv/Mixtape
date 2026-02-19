import type { Track } from "../track";

/* ===== Prisma-like structures ===== */
export type PlaylistAuthorDTO = {
  id: string;
  first_name: string;
  last_name: string;
  avatar_seed: string | null;
}


export type PlaylistGenreDTO = {
  genre: {
    id: string;
    name: string;
  };
};

export type PlaylistTagDTO = {
  tag: {
    id: string;
    name: string;
  };
};

export type PlaylistTrackDTO = {
  position: number;
  track: Track;
};

export type PlaylistDTO = {
  id: string;
  title: string;
  description: string | null;
  cover_url: string | null;
  is_public: boolean;
  total_duration_ms: number;

  genres: PlaylistGenreDTO[];
  tags: PlaylistTagDTO[];
  tracks: PlaylistTrackDTO[];        // ⬅️ НЕ optional

  liked_by: { user_id: string }[];
  plays_count: number;
  author: PlaylistAuthorDTO;         // ⬅️ НЕ optional
};

export type PlaylistPreviewDTO = {
  id: string;
  title: string;
  cover_url: string | null;
  is_public: boolean;

  tracks_count: number;
  likes_count: number;
  plays_count: number;

  genres: string[];   // ✅ ВАЖЛИВО
  tags: string[];     // ✅ ВАЖЛИВО

  author?: PlaylistAuthorDTO;
};

export type PlaylistEditDTO = {
  title: string;
  description: string | null;
  is_public: boolean;
  cover_url: string | null;

  genres: string[]; // genre_id[]
  tags: string[];   // tag_id[]

  tracks: {
    id: string;
    position: number;
    track: Track;
  }[];
};
