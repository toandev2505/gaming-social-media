import {
    deleteRequest,
    getJson,
    postJson,
    putJson,
  } from "@/core/api/http-client";
  import {
    CreateGameCategoryRequest,
    GameCategoryResponse,
    UpdateGameCategoryRequest,
  } from "./game-category.types";
  
  function unwrapList(res: unknown): GameCategoryResponse[] {
    if (Array.isArray(res)) return res as GameCategoryResponse[];
    const wrapper = res as {
      data?: unknown;
      content?: unknown;
      result?: unknown;
    } | null;
    if (Array.isArray(wrapper?.data)) return wrapper.data as GameCategoryResponse[];
    if (Array.isArray(wrapper?.content)) return wrapper.content as GameCategoryResponse[];
    if (Array.isArray(wrapper?.result)) return wrapper.result as GameCategoryResponse[];
    return [];
  }
  
  function unwrapItem(res: unknown): GameCategoryResponse {
    const wrapper = res as { data?: unknown; result?: unknown } | null;
    return (wrapper?.data ?? wrapper?.result ?? res) as GameCategoryResponse;
  }
  
  export const gameCategoryService = {
    async getCategories(includeInactive = false): Promise<GameCategoryResponse[]> {
      const query = new URLSearchParams();
      if (includeInactive) {
        query.set("includeInactive", "true");
      }
      const qs = query.toString();
      const res = await getJson<unknown>(
        `/api/v1/game-categories${qs ? `?${qs}` : ""}`
      );
      return unwrapList(res);
    },
  
    async getById(id: number): Promise<GameCategoryResponse> {
      const res = await getJson<unknown>(`/api/v1/game-categories/${id}`);
      return unwrapItem(res);
    },
  
    async getBySlug(slug: string): Promise<GameCategoryResponse> {
      const res = await getJson<unknown>(
        `/api/v1/game-categories/slug/${encodeURIComponent(slug)}`
      );
      return unwrapItem(res);
    },
  
    async create(
      payload: CreateGameCategoryRequest
    ): Promise<GameCategoryResponse> {
      const res = await postJson<unknown, CreateGameCategoryRequest>(
        "/api/v1/game-categories",
        payload
      );
      return unwrapItem(res);
    },
  
    async update(
      id: number,
      payload: UpdateGameCategoryRequest
    ): Promise<GameCategoryResponse> {
      const res = await putJson<unknown, UpdateGameCategoryRequest>(
        `/api/v1/game-categories/${id}`,
        payload
      );
      return unwrapItem(res);
    },
  
    delete(id: number): Promise<void> {
      return deleteRequest(`/api/v1/game-categories/${id}`);
    },
  };