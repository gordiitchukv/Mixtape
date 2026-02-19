import { api } from "./http";

export type ProfileStats = {
  playlistsCount: number;
  likedCount: number;
  totalTracks: number;
};

export const profileApi = {
  async getStats(): Promise<ProfileStats> {
    const res = await api.get<ProfileStats>("/profile/stats");
    return res.data;
  },
};
