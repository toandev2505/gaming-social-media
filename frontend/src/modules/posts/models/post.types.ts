export type PostStatus = "PUBLISHED" | "HIDDEN" | "DELETED" | string;

export interface PostResponse {
  id: number;
  accountId: number;
  authorName?: string | null;
  authorUsername?: string | null;
  authorAvatarUrl?: string | null;
  communityName?: string | null;
  content: string;
  mediaUrls?: string[] | null;
  status: PostStatus;
  createdAt?: string;
  modifiedAt?: string;
  likesCount?: number;
  commentsCount?: number;
}

export interface CreatePostRequest {
  content: string;
  mediaUrls?: string[];
}

export interface UpdatePostRequest {
  content: string;
  mediaUrls?: string[];
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

export interface PostCardVM {
  id: number;
  accountId: number;
  authorName: string;
  authorHandle: string;
  authorAvatarUrl: string;
  communityLabel: string;
  content: string;
  imageUrls: string[];
  badgeLabel: "POST" | "IMAGE";
  status: PostStatus;
  createdAtText: string;
  likesCount: number;
  commentsCount: number;
}