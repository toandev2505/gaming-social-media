export interface GameCategorySummary {
  id: number;
  name: string;
  slug?: string;
  iconUrl?: string | null;
  status?: boolean;
}

export interface QuickCategoryItem {
  id: number | null;
  label: string;
}

export const DEFAULT_QUICK_CATEGORIES: QuickCategoryItem[] = [
  { id: null, label: "Tất cả" },
];

export function buildQuickCategories(
  categories: GameCategorySummary[]
): QuickCategoryItem[] {
  const active = categories.filter((c) => c.status !== false);

  const otherCategory = active.find(
    (c) =>
      c.slug?.trim().toLowerCase() === "other" ||
      c.name.trim().toLowerCase() === "other"
  );

  const nonOtherTop4 = active
    .filter((c) => c.id !== otherCategory?.id)
    .slice(0, 4);

  const top5: QuickCategoryItem[] = otherCategory
    ? [
        ...nonOtherTop4.map((c) => ({ id: c.id, label: c.name })),
        { id: otherCategory.id, label: otherCategory.name },
      ]
    : active.slice(0, 5).map((c) => ({ id: c.id, label: c.name }));

  return [{ id: null, label: "Tất cả" }, ...top5];
}

export interface ProfileResponse {
  id?: number;
  accountId: number;
  username?: string | null;
  role?: string | null;
  isCreator?: boolean;
  displayName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  socialLinks?: string | null;
  favoriteGames?: GameCategorySummary[];
  createdAt?: string;
  updatedAt?: string;
}

export interface UpdateProfileRequest {
  displayName: string;
  avatarUrl?: string | null;
  bio?: string | null;
  socialLinks?: string | null;
  /** Truyền danh sách ID game yêu thích (null = giữ nguyên, [] = xóa hết) */
  favoriteGameIds: number[];
}

export interface FollowResponse {
  followerId: number;
  followingId: number;
  following: boolean;
  targetFollowerCount: number;
  currentFollowingCount: number;
}

export interface FollowUserItemResponse {
  accountId: number;
  username?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  followerCount?: number | null;
  followingCount?: number | null;
  following?: boolean | null;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}