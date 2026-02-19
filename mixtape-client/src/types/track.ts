// Мінімальний трек (пошук, списки, track row)
export type TrackPreview = {
  id: string;
  title: string;
  artist: string;
  duration: number;
};

// Повний трек (плеєр, play, queue)
export type Track = TrackPreview & {
  audio_url: string;
};
