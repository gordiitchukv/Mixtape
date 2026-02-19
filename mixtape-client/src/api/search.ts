import { api}  from "./http";
import type { SearchResult } from "../types/search";

export function search(query: string) {
  return api.get<SearchResult[]>(`/search?q=${encodeURIComponent(query)}`);
}
