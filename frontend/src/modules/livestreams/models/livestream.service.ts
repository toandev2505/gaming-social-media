import { getJson, postJson, putJson } from "@/core/api/http-client";
import {
  CreateLivestreamRoomRequest,
  LivestreamHostDetailResponse,
  LivestreamPageResponse,
  LivestreamRoomResponse,
  LivestreamStatus,
  UpdateLivestreamRoomRequest,
} from "./livestream.types";

const BASE_PATH = "/api/v1/livestreams";

export interface GetLivestreamsParams {
  status?: LivestreamStatus | null;
  creatorId?: number | null;
  page?: number;
  size?: number;
}

export const livestreamService = {
  getRooms(params: GetLivestreamsParams = {}): Promise<LivestreamPageResponse> {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.creatorId != null) query.set("creatorId", String(params.creatorId));
    query.set("page", String(params.page ?? 0));
    query.set("size", String(params.size ?? 12));
    return getJson<LivestreamPageResponse>(`${BASE_PATH}?${query.toString()}`);
  },

  getById(roomId: number | string): Promise<LivestreamRoomResponse> {
    return getJson<LivestreamRoomResponse>(`${BASE_PATH}/${roomId}`);
  },

  getHostDetail(roomId: number | string): Promise<LivestreamHostDetailResponse> {
    return getJson<LivestreamHostDetailResponse>(`${BASE_PATH}/${roomId}/host`);
  },

  create(payload: CreateLivestreamRoomRequest): Promise<LivestreamHostDetailResponse> {
    return postJson<LivestreamHostDetailResponse, CreateLivestreamRoomRequest>(
      BASE_PATH,
      payload
    );
  },

  update(
    roomId: number | string,
    payload: UpdateLivestreamRoomRequest
  ): Promise<LivestreamHostDetailResponse> {
    return putJson<LivestreamHostDetailResponse, UpdateLivestreamRoomRequest>(
      `${BASE_PATH}/${roomId}`,
      payload
    );
  },

  startLive(roomId: number | string): Promise<LivestreamHostDetailResponse> {
    return postJson<LivestreamHostDetailResponse, Record<string, never>>(
      `${BASE_PATH}/${roomId}/start`,
      {}
    );
  },

  endLive(
    roomId: number | string,
    vodUrl?: string
  ): Promise<LivestreamHostDetailResponse> {
    const query = new URLSearchParams();
    if (vodUrl && vodUrl.trim()) {
      query.set("vodUrl", vodUrl.trim());
    }
    const qs = query.toString();
    return postJson<LivestreamHostDetailResponse, Record<string, never>>(
      `${BASE_PATH}/${roomId}/end${qs ? `?${qs}` : ""}`,
      {}
    );
  },
};