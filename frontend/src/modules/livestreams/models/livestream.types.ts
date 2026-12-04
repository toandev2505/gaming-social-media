export type LivestreamStatus = "OFFLINE" | "LIVE" | "ENDED";

export interface LivestreamRoomResponse {
  id: number;
  creatorId: number;
  creatorName?: string | null;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  playbackUrl?: string | null;
  streamKey?: string | null;
  status: LivestreamStatus;
  vodUrl?: string | null;
  viewerCount?: number | null;
  gameCategoryId?: number | null;
  gameCategoryName?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface LivestreamHostDetailResponse extends LivestreamRoomResponse {
  streamKey: string;
  rtmpUrl?: string | null;
}

export interface CreateLivestreamRoomRequest {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  gameCategoryId?: number | null;
}

export interface UpdateLivestreamRoomRequest {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  gameCategoryId?: number | null;
}

export interface LivestreamPageResponse {
  content: LivestreamRoomResponse[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}