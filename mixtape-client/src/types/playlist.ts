import type { Track } from "./track";

export type PlaylistAuthor = {
  id: string;
  first_name: string;
  last_name: string;
  avatar_seed: string | null;
};

/* Для списків (Home, Profile) */
export type PlaylistPreview = {
  id: string;
  title: string;
  cover_url: string | null;
  is_public: boolean;

  tracks_count: number;
  likes_count: number;
  plays_count: number;

  genres: string[];   // ✅ МАСИВ
  tags: string[];     // ✅ МАСИВ
  author?: PlaylistAuthor;
};

/* Повна сторінка плейлиста */
export type PlaylistFull = {
  id: string;
  title: string;
  
  description: string | null;
  author?: PlaylistAuthor;
  cover_url: string | null;
  is_public: boolean;
  total_duration_ms: number;

  genres: string[];
  tags: string[];

  tracks: PlaylistTrack[];
  likes_count: number;
  plays_count: number;
};

/* Трек у плейлисті */
export type PlaylistTrack = {
  position: number;
  track: Track;
};

export interface CreatePlaylistPayload {
  title: string;
  description?: string;
  cover_url?: string | null;
  is_public?: boolean;

  genres?: string[]; // масив genre_id
  tags?: string[];   // масив tag_id

  tracks?: {
    id: string;       // track_id
    position: number; // позиція
  }[];
}
