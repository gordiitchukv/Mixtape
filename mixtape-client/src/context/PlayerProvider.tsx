import { useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Track } from "../types/track";
import { PlayerContext } from "./PlayerContext";
import { playlistApi } from "../api/playlists";

export type RepeatMode = "off" | "all" | "one";

const LISTEN_THRESHOLD_SEC = 20;
const PLAY_COOLDOWN_MS = 60_000; // 1 хв

export default function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /* ===================== CORE REFS ===================== */

  const queueRef = useRef<Track[]>([]);
  const shuffledRef = useRef<Track[] | null>(null);
  const indexRef = useRef<number>(-1);

  const repeatRef = useRef<RepeatMode>("off");
  const shuffleRef = useRef<boolean>(false);

  // поточний плейлист (ref, щоб onTimeUpdate завжди бачив актуальне)
  const playlistIdRef = useRef<string | null>(null);

  // “чи вже рахували play у цій сесії плейлиста?”
  const playlistListenSentRef = useRef(false);

  // антинакрутка: останній час play на конкретний playlistId
  const lastPlayAtByPlaylistRef = useRef<Map<string, number>>(new Map());

  /* ===================== UI STATE ===================== */

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);

  const [currentPlaylistTitle, setCurrentPlaylistTitleState] = useState<
    string | null
  >(null);

  const [currentPlaylistId, setCurrentPlaylistIdState] = useState<
    string | null
  >(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);

  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [shuffle, setShuffle] = useState(false);

  /* ===================== SETTERS ===================== */

  // IMPORTANT: ці сеттери синхронять і state, і ref
  const setCurrentPlaylistId = (id: string | null) => {
    setCurrentPlaylistIdState(id);

    const prev = playlistIdRef.current;
    playlistIdRef.current = id;

    // новий плейлист = нова сесія підрахунку
    if (prev !== id) {
      playlistListenSentRef.current = false;
    }
  };

  const setCurrentPlaylistTitle = (title: string | null) => {
    setCurrentPlaylistTitleState(title);
  };

  /* ===================== HELPERS ===================== */

  function shuffleArray<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function getActiveQueue(): Track[] {
    return shuffleRef.current && shuffledRef.current
      ? shuffledRef.current
      : queueRef.current;
  }

  function setIndexForTrack(track: Track, q: Track[]) {
    indexRef.current = q.findIndex((t) => t.id === track.id);
  }

  function rebuildShuffleKeepingCurrent() {
    if (!shuffleRef.current) {
      shuffledRef.current = null;
      return;
    }

    const shuffled = shuffleArray(queueRef.current);
    shuffledRef.current = shuffled;

    if (currentTrack) {
      setIndexForTrack(currentTrack, shuffled);
    }
  }

  /* ===================== PLAYBACK ===================== */

  /**
   * play(track, queue?) — queue передаємо ТІЛЬКИ коли запускаємо плейлист/новий список
   * ВАЖЛИВО: якщо queue передали — це “новий старт” (але НЕ новий playlistId!)
   * playlistId змінюється тільки через setCurrentPlaylistId(...) ззовні (PlaylistView)
   */
  const play = async (track: Track, newQueue?: Track[]) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (newQueue) {
      // ✅ новий запуск з новою чергою
      queueRef.current = newQueue;

      // ✅ індекс ОБОВʼЯЗКОВО перерахувати
      if (shuffleRef.current) {
        const shuffled = shuffleArray(newQueue);
        shuffledRef.current = shuffled;
        setIndexForTrack(track, shuffled);
      } else {
        shuffledRef.current = null;
        setIndexForTrack(track, newQueue);
      }

      // ✅ ключ: нова “play-сесія” для поточного playlistId
      // (це блокується cooldown'ом, але дозволяє рахувати 1 раз за запуск)
      playlistListenSentRef.current = false;
    } else {
      // без нової черги — просто знайдемо індекс у поточній активній черзі
      const q = getActiveQueue();
      setIndexForTrack(track, q);
    }

    audio.src = track.audio_url;
    audio.currentTime = 0;
    audio.load();

    setCurrentTime(0);
    setDuration(0);
    setCurrentTrack(track);

    try {
      await audio.play();
    } catch (err) {
      console.warn("Play blocked:", err);
    }
  };

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (audio.paused) {
      try {
        await audio.play();
      } catch (err) {
        console.warn("Play blocked:", err);
      }
    } else {
      audio.pause();
    }
  };

  const next = () => {
    const q = getActiveQueue();
    if (!q.length) return;

    // якщо індекс “втратився” — відновимо по currentTrack
    if (indexRef.current === -1 && currentTrack) {
      setIndexForTrack(currentTrack, q);
    }

    // repeat one
    if (repeatRef.current === "one" && indexRef.current !== -1) {
      void play(q[indexRef.current]);
      return;
    }

    const nextIndex = indexRef.current + 1;

    if (nextIndex < q.length) {
      indexRef.current = nextIndex;
      void play(q[indexRef.current]);
      return;
    }

    // закінчили плейлист
    if (repeatRef.current === "all") {
      indexRef.current = 0;
      void play(q[0]);
    }
  };

  const prev = () => {
    const q = getActiveQueue();
    if (!q.length) return;

    if (indexRef.current === -1 && currentTrack) {
      setIndexForTrack(currentTrack, q);
    }

    if (indexRef.current > 0) {
      indexRef.current -= 1;
      void play(q[indexRef.current]);
    } else {
      // на першому треку — просто перезапустити його
      void play(q[0]);
    }
  };

  const seek = (time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setCurrentTime(time);
  };

  const setVolume = (v: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = v;
    setVolumeState(v);
  };

  const toggleRepeat = () => {
    setRepeat((prevMode) => {
      const nextMode =
        prevMode === "off" ? "all" : prevMode === "all" ? "one" : "off";
      repeatRef.current = nextMode;
      return nextMode;
    });
  };

  const toggleShuffle = () => {
    const nextVal = !shuffleRef.current;
    shuffleRef.current = nextVal;
    setShuffle(nextVal);
    rebuildShuffleKeepingCurrent();
  };

  /* ===================== PLAY COUNTING ===================== */

  const maybeRecordPlaylistPlay = async () => {
    const pid = playlistIdRef.current;
    if (!pid) return;

    // 1) один раз за запуск/сесію
    if (playlistListenSentRef.current) return;

    // 2) cooldown
    const now = Date.now();
    const last = lastPlayAtByPlaylistRef.current.get(pid) ?? 0;
    if (now - last < PLAY_COOLDOWN_MS) return;

    playlistListenSentRef.current = true;
    lastPlayAtByPlaylistRef.current.set(pid, now);

    try {
      await playlistApi.recordRecentlyPlayed(pid);
    } catch (err) {
      console.error("Failed to record play:", err);
      // якщо бек впав — дозволимо повторити спробу
      playlistListenSentRef.current = false;
    }
  };

  /* ===================== CONTEXT VALUE ===================== */

  const value = {
    currentTrack,
    currentPlaylistTitle,
    currentPlaylistId,
    isPlaying,
    currentTime,
    duration,
    volume,
    repeat,
    shuffle,

    play,
    toggle,
    next,
    prev,
    seek,
    setVolume,

    setCurrentPlaylistTitle,
    setCurrentPlaylistId,

    toggleRepeat,
    toggleShuffle,

    reset: () => {},
  };

  /* ===================== RENDER ===================== */

  return (
    <PlayerContext.Provider value={value}>
      {children}

      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => {
          const audio = audioRef.current;
          if (!audio) return;

          setCurrentTime(audio.currentTime);

          if (audio.currentTime >= LISTEN_THRESHOLD_SEC) {
            void maybeRecordPlaylistPlay();
          }
        }}
        onLoadedMetadata={() => {
          const audio = audioRef.current;
          if (!audio) return;
          if (Number.isFinite(audio.duration)) setDuration(audio.duration);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={next}
      />
    </PlayerContext.Provider>
  );
}
