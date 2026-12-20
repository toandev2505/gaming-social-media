import { deleteJson, getJson, postJson, putJson } from "@/core/api/http-client";
import {
  FollowResponse,
  FollowUserItemResponse,
  GameCategorySummary,
  PageResponse,
  ProfileResponse,
  UpdateProfileRequest,
} from "./profile.types";

function unwrapItem<T>(res: unknown): T {
  const wrapper = res as { data?: unknown; result?: unknown } | null;
  return (wrapper?.data ?? wrapper?.result ?? res) as T;
}

function unwrapPage<T>(res: unknown, fallbackSize = 20): PageResponse<T> {
  const body = unwrapItem<PageResponse<T> | T[]>(res);
  if (Array.isArray(body)) {
    return {
      content: body,
      totalPages: body.length > 0 ? 1 : 0,
      totalElements: body.length,
      number: 0,
      size: fallbackSize,
    };
  }
  return {
    content: Array.isArray(body?.content) ? body.content : [],
    totalPages: Number(body?.totalPages ?? 0),
    totalElements: Number(body?.totalElements ?? 0),
    number: Number(body?.number ?? 0),
    size: Number(body?.size ?? fallbackSize),
  };
}

export const profileService = {
  async getMyProfile(): Promise<ProfileResponse> {
    const res = await getJson<unknown>("/api/v1/profiles/me");
    return unwrapItem<ProfileResponse>(res);
  },

  async getProfileByUsername(username: string): Promise<ProfileResponse> {
    const cleanUsername = decodeURIComponent(username)
      .replace(/^@/, "")
      .trim();

    const res = await getJson<unknown>(
      `/api/v1/profiles/username/${encodeURIComponent(cleanUsername)}`
    );
    return unwrapItem<ProfileResponse>(res);
  },

  async getProfileByAccountId(accountId: number | string): Promise<ProfileResponse> {
    const res = await getJson<unknown>(`/api/v1/profiles/${accountId}`);
    return unwrapItem<ProfileResponse>(res);
  },

  async updateMyProfile(payload: UpdateProfileRequest): Promise<ProfileResponse> {
    const res = await putJson<unknown, UpdateProfileRequest>(
      "/api/v1/profiles/me",
      payload
    );
    return unwrapItem<ProfileResponse>(res);
  },

  async getAllGameCategories(): Promise<GameCategorySummary[]> {
    const res = await getJson<
      | GameCategorySummary[]
      | { content?: GameCategorySummary[]; data?: GameCategorySummary[] }
    >("/api/v1/game-categories");

    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.content)) return res.content;
    if (Array.isArray(res?.data)) return res.data;
    return [];
  },

  async follow(targetAccountId: number | string): Promise<FollowResponse> {
    const res = await postJson<unknown, Record<string, never>>(
      `/api/v1/profiles/${targetAccountId}/follow`,
      {}
    );
    return unwrapItem<FollowResponse>(res);
  },

  async unfollow(targetAccountId: number | string): Promise<FollowResponse> {
    const res = await deleteJson<unknown>(
      `/api/v1/profiles/${targetAccountId}/follow`
    );
    return unwrapItem<FollowResponse>(res);
  },

  async getFollowers(
    accountId: number | string,
    page = 0,
    size = 20
  ): Promise<PageResponse<FollowUserItemResponse>> {
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    const res = await getJson<unknown>(
      `/api/v1/profiles/${accountId}/followers?${query.toString()}`
    );
    return unwrapPage<FollowUserItemResponse>(res, size);
  },

  async getFollowing(
    accountId: number | string,
    page = 0,
    size = 20
  ): Promise<PageResponse<FollowUserItemResponse>> {
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
    });
    const res = await getJson<unknown>(
      `/api/v1/profiles/${accountId}/following?${query.toString()}`
    );
    return unwrapPage<FollowUserItemResponse>(res, size);
  },
};