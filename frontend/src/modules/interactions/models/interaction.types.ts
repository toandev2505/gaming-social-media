export type InteractionTargetType = "VIDEO" | "POST";
export type InteractionType = "LIKE" | "COMMENT" | "SHARE";
export type InteractionStatus = "ACTIVE" | "DELETED";

export interface InteractionSummaryResponse {
  targetType?: InteractionTargetType;
  targetId?: number;
  likesCount?: number;
  likeCount?: number;
  commentsCount?: number;
  commentCount?: number;
  sharesCount?: number;
  shareCount?: number;
  liked?: boolean;
  isLiked?: boolean;
  likedByCurrentUser?: boolean;
}

export interface InteractionResponse {
  id: number;
  accountId: number;
  authorName?: string | null;
  authorUsername?: string | null;
  authorAvatarUrl?: string | null;
  targetId: number;
  targetType: InteractionTargetType;
  type: InteractionType;
  content?: string | null;
  status: InteractionStatus;
  createdAt?: string;
  modifiedAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

export interface ToggleLikeRequest {
  targetType: InteractionTargetType;
  targetId: number;
}

export interface CreateCommentRequest {
  targetType: InteractionTargetType;
  targetId: number;
  content: string;
}

export interface UpdateCommentRequest {
  content: string;
}

export interface ShareRequest {
  targetType: InteractionTargetType;
  targetId: number;
  content?: string;
}

export interface InteractionSummaryVM {
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
}

export interface InteractionCommentVM {
  id: number;
  accountId: number;
  authorName: string;
  authorAvatarUrl: string;
  content: string;
  createdAtText: string;
}

export interface KnownAccountProfile {
  accountId: number | string;
  name?: string | null;
  handle?: string | null;
  avatarUrl?: string | null;
}

export interface InteractionResponse {
  id: number;
  accountId: number;
  authorName?: string | null;
  authorUsername?: string | null;
  authorHandle?: string | null;
  authorAvatarUrl?: string | null;
  targetId: number;
  targetType: InteractionTargetType;
  type: InteractionType;
  content?: string | null;
  status: InteractionStatus;
  createdAt?: string;
  modifiedAt?: string;
}
