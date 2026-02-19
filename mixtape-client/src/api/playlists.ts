import { api } from "./http";
import type {
  PlaylistDTO,
  PlaylistEditDTO,
  PlaylistPreviewDTO,
} from "../types/api/playlist.dto";
import type {
  PlaylistPreview,
  PlaylistFull,
} from "../types/playlist";


function normalizePreview(p: PlaylistPreviewDTO): PlaylistPreview {
  return {
    id: p.id,
    title: p.title,
    cover_url: p.cover_url,
    is_public: p.is_public,

    tracks_count: p.tracks_count,
    likes_count: p.likes_count,
    plays_count: p.plays_count,

    genres: p.genres ?? [], 
    tags: p.tags ?? [],
    author: p.author,
  };
}

function normalizeFull(p: PlaylistDTO): PlaylistFull {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    cover_url: p.cover_url,
    is_public: p.is_public,
    total_duration_ms: p.total_duration_ms,

    genres: p.genres.map(g => g.genre.name),
    tags: p.tags.map(t => t.tag.name),

    tracks: p.tracks.map(t => ({
      position: t.position,
      track: t.track,
    })),

    likes_count: p.liked_by.length,
    plays_count: p.plays_count,

    author: {
      id: p.author.id,
      first_name: p.author.first_name,
      last_name: p.author.last_name,
      avatar_seed: p.author.avatar_seed,
    },
  };
}

export const playlistApi = {
  async create(formData: FormData): Promise<PlaylistFull> {
    const res = await api.post<{ playlist: PlaylistDTO }>(
      "/playlists/create",
      formData
    );
    return normalizeFull(res.data.playlist);
  },

  async update(id: string, formData: FormData): Promise<void> {
    await api.put(`/playlists/${id}`, formData);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/playlists/${id}`);
  },

  async getForEdit(id: string): Promise<PlaylistEditDTO> {
    const res = await api.get<PlaylistEditDTO>(`/playlists/${id}/edit`);
    return res.data;
  },

  async my(): Promise<PlaylistPreview[]> {
    const res = await api.get<{ playlists: PlaylistPreviewDTO[] }>(
      "/playlists/my"
    );
    return res.data.playlists.map(normalizePreview);
  },

  async getPublic(): Promise<PlaylistPreview[]> {
    const res = await api.get<{ playlists: PlaylistPreviewDTO[] }>(
      "/playlists/public"
    );
    return res.data.playlists.map(normalizePreview);
  },

  async likedPlaylists(): Promise<PlaylistPreview[]> {
    const res = await api.get<{ playlists: PlaylistPreviewDTO[] }>(
      "/playlists/liked"
    );
    return res.data.playlists.map(normalizePreview);
  },

    async recordRecentlyPlayed(id: string): Promise<void> {
    await api.post(`/playlists/${id}/play`);
  },

    async getById(id: string): Promise<PlaylistFull> {
    const res = await api.get<PlaylistDTO>(`/playlists/${id}`);
    return normalizeFull(res.data);
  },

  like: async (id: string): Promise<void> => {
    await api.post(`/playlists/${id}/like`);
  },

  unlike: async (id: string): Promise<void> => {
    await api.delete(`/playlists/${id}/like`);
  },

  liked: async (id: string): Promise<boolean> => {
    const res = await api.get<{ liked: boolean }>(
      `/playlists/${id}/liked`
    );
    return res.data.liked;
  },

   async recentlyPlayed(): Promise<PlaylistPreview[]> {
    const res = await api.get<{ playlists: PlaylistPreviewDTO[] }>(
      "/playlists/me/recently-played"
    );
    return res.data.playlists.map(normalizePreview);
  },

  async popular(): Promise<PlaylistPreview[]> {
    const res = await api.get<{ playlists: PlaylistPreviewDTO[] }>(
      "/playlists/popular"
  );
  return res.data.playlists.map(normalizePreview);
},

async new(): Promise<PlaylistPreview[]> {
  const res = await api.get<{ playlists: PlaylistPreviewDTO[] }>(
    "/playlists/new"
  );
  return res.data.playlists.map(normalizePreview);
}

};
