import { api } from "./http";
import type { PublicUser } from "../types/user";
import type { PlaylistPreview } from "../types/playlist";

export const usersApi = {
  async getById(userId: string): Promise<PublicUser> {
    const res = await api.get<{ user: PublicUser }>(
      `/users/${userId}`
    );
    return res.data.user;
  },

  async getPublicPlaylists(userId: string): Promise<PlaylistPreview[]> {
    const res = await api.get<{ playlists: PlaylistPreview[] }>(
      `/users/${userId}/playlists`
    );
    return res.data.playlists;
  },
};
