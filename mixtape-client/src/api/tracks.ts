// api/tracks.ts
import { api } from "./http";
import type { Track } from "../types/track";

export function getTrack(id: string) {
  return api.get<{ track: Track }>(`/tracks/${id}`);
}

export function getTrackPlaylists(trackId: string) {
  return api.get(`/tracks/${trackId}/playlists`);
}
