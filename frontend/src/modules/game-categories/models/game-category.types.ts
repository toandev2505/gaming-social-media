// src/modules/game-categories/models/game-category.types.ts
export interface GameCategoryResponse {
  id: number;
  name: string;
  slug: string;
  iconUrl?: string | null;
  status: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateGameCategoryRequest {
  name: string;
  slug: string;
  iconUrl?: string;
  status?: boolean;
}

export interface UpdateGameCategoryRequest {
  name?: string;
  slug?: string;
  iconUrl?: string;
  status?: boolean;
}

export interface GameCategoryCardVM {
  id: number;
  name: string;
  slug: string;
  tagLabel: string;
  coverImageUrl: string;
  statusText: string;
  status: boolean;
}