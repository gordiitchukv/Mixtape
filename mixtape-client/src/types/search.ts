export type SearchPlaylistResult = {
  id: string;
  title: string;
  type: "playlist";
};

export type SearchTrackResult = {
  id: string;
  title: string;
  subtitle: string; // artist
  type: "track";
};

export type SearchResult = SearchPlaylistResult | SearchTrackResult;
