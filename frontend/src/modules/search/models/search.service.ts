export type SearchType = "ALL" | "VIDEO" | "CATEGORY" | "POST" | "PROFILE";

export interface SearchResultItem {
  type: Exclude<SearchType, "ALL">;
  id: number;
  accountId: number | null;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  metricCount: number | null;
}

export interface GlobalSearchResponse {
  query: string;
  videos: SearchResultItem[];
  categories: SearchResultItem[];
  posts: SearchResultItem[];
  profiles: SearchResultItem[];
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export const searchService = {
  async search(
    q: string,
    type: SearchType = "ALL",
    page = 0,
    size = 8,
    signal?: AbortSignal
  ): Promise<GlobalSearchResponse> {
    const trimmed = q.trim();
    if (!trimmed) {
      return { query: "", videos: [], categories: [], posts: [], profiles: [] };
    }

    const params = new URLSearchParams({
      q: trimmed,
      type,
      page: String(page),
      size: String(size),
    });

    const res = await fetch(`${API_BASE}/api/v1/search?${params.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });

    if (!res.ok) {
      throw new Error(`Search failed (${res.status})`);
    }

    const raw = (await res.json()) as {
      data?: GlobalSearchResponse;
      result?: GlobalSearchResponse;
    } & Partial<GlobalSearchResponse>;

    const payload = raw.data ?? raw.result ?? raw;

    return {
      query: payload.query ?? trimmed,
      videos: Array.isArray(payload.videos) ? payload.videos : [],
      categories: Array.isArray(payload.categories) ? payload.categories : [],
      posts: Array.isArray(payload.posts) ? payload.posts : [],
      profiles: Array.isArray(payload.profiles) ? payload.profiles : [],
    };
  },
};
