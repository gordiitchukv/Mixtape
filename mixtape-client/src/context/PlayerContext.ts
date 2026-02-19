import { createContext } from "react";
import type { Track } from "../types/track";

export type RepeatMode = "off" | "all" | "one";

export interface PlayerContextValue {
  currentTrack: Track | null;

  currentPlaylistTitle: string | null;
  currentPlaylistId: string | null;
  setCurrentPlaylistTitle: (title: string | null) => void;
  setCurrentPlaylistId: (id: string | null) => void;

  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;

  repeat: RepeatMode;
  shuffle: boolean;

  play: (track: Track, queue?: Track[], playlistId?: string) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (v: number) => void;

  toggleRepeat: () => void;
  toggleShuffle: () => void;

  reset: () => void;
}

export const PlayerContext = createContext<PlayerContextValue | null>(null);
