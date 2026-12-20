"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { gameCategoryService } from "../models/game-category.service";
import {
  GameCategoryCardVM,
  GameCategoryResponse,
} from "../models/game-category.types";

export type CategorySortMode = "live-activity" | "name";

const FOLLOWED_STORAGE_KEY = "leemed_followed_game_categories";

const DEFAULT_GENRE_CHIPS = [
  "FPS",
  "RPG",
  "Battle Royale",
  "MOBA",
  "Sandbox",
  "Phiêu lưu",
];

export function slugifyCategoryName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function resolveCoverUrl(item: GameCategoryResponse): string {
  const trimmed = item.iconUrl?.trim();
  if (trimmed) return trimmed;
  const seed = encodeURIComponent(item.slug || item.name || "leemed-game");
  return `https://picsum.photos/seed/${seed}/640/360`;
}

function mapToCardVM(item: GameCategoryResponse): GameCategoryCardVM {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug || String(item.id),
    tagLabel: "CỘNG ĐỒNG GAME",
    coverImageUrl: resolveCoverUrl(item),
    statusText: item.status ? "Đang hoạt động" : "Tạm ẩn",
    status: Boolean(item.status),
  };
}

export function useGameCategoriesViewModel() {
  const [rawCategories, setRawCategories] = useState<GameCategoryResponse[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>("ALL");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [sortMode, setSortMode] = useState<CategorySortMode>("live-activity");
  const [showAllExpanded, setShowAllExpanded] = useState(false);

  const [followedIds, setFollowedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Admin modal states (khớp @PreAuthorize("hasRole('ADMIN')"))
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [draftIconUrl, setDraftIconUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const session = getStoredSession();
  const sessionUser = session.user as
    | { role?: string; roles?: string[] }
    | null;
  const isAuthenticated = Boolean(session.token);

  const normalizedRole = (session.role || sessionUser?.role || "")
    .trim()
    .toUpperCase()
    .replace(/^ROLE_/, "");

  const isAdmin =
    normalizedRole === "ADMIN" ||
    Boolean(sessionUser?.roles?.some((r) => r.toUpperCase().includes("ADMIN")));

  const canManageCategories = isAuthenticated && isAdmin;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(FOLLOWED_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setFollowedIds(parsed.map(Number).filter(Number.isFinite));
        }
      }
    } catch {
      // Bỏ qua lỗi storage
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const list = await gameCategoryService.getCategories(false);
      setRawCategories(list);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải danh sách danh mục game.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const genreChips = useMemo(() => DEFAULT_GENRE_CHIPS, []);

  const categories = useMemo(() => {
    const mapped = rawCategories.map(mapToCardVM);

    const q = searchKeyword.trim().toLowerCase();
    const searched = q
      ? mapped.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.slug.toLowerCase().includes(q) ||
            c.tagLabel.toLowerCase().includes(q)
        )
      : mapped;

    return [...searched].sort((a, b) => {
      if (sortMode === "name") {
        return a.name.localeCompare(b.name, "vi");
      }
      return b.id - a.id;
    });
  }, [rawCategories, searchKeyword, sortMode]);

  const toggleFollowCategory = (category: GameCategoryCardVM) => {
    setFollowedIds((prev) => {
      const exists = prev.includes(category.id);
      const next = exists
        ? prev.filter((id) => id !== category.id)
        : [...prev, category.id];
      try {
        window.localStorage.setItem(FOLLOWED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Bỏ qua lỗi storage
      }
      setFeedbackMessage(
        exists
          ? `Đã bỏ theo dõi danh mục ${category.name}.`
          : `Đã theo dõi danh mục ${category.name}.`
      );
      return next;
    });
  };

  const handleDraftNameChange = (value: string) => {
    setDraftName(value);
    if (!slugTouched) {
      setDraftSlug(slugifyCategoryName(value));
    }
  };

  const handleDraftSlugChange = (value: string) => {
    setSlugTouched(true);
    setDraftSlug(slugifyCategoryName(value));
  };

  const openCreateModal = () => {
    if (!canManageCategories) return;
    setDraftName("");
    setDraftSlug("");
    setSlugTouched(false);
    setDraftIconUrl("");
    setErrorMessage(null);
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    if (submitting) return;
    setCreateModalOpen(false);
  };

  const submitCreateCategory = async () => {
    if (!canManageCategories) {
      setErrorMessage("Chỉ tài khoản ADMIN mới có quyền tạo danh mục game.");
      return;
    }

    const trimmedName = draftName.trim();
    if (!trimmedName) {
      setErrorMessage("Tên danh mục game không được để trống.");
      return;
    }

    if (trimmedName.length > 100) {
      setErrorMessage("Tên danh mục game tối đa 100 ký tự.");
      return;
    }

    const finalSlug = (draftSlug.trim() || slugifyCategoryName(trimmedName)).slice(
      0,
      120
    );

    if (!finalSlug) {
      setErrorMessage("Không thể tạo slug hợp lệ từ tên danh mục này.");
      return;
    }

    const trimmedIcon = draftIconUrl.trim();
    if (trimmedIcon.length > 500) {
      setErrorMessage("Icon URL tối đa 500 ký tự.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage(null);
      await gameCategoryService.create({
        name: trimmedName,
        slug: finalSlug,
        iconUrl: trimmedIcon || undefined,
        status: true,
      });
      setCreateModalOpen(false);
      setFeedbackMessage(`Đã tạo danh mục game "${trimmedName}".`);
      await fetchCategories();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tạo danh mục game. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCategory = async (category: GameCategoryCardVM) => {
    if (!canManageCategories) {
      setErrorMessage("Chỉ tài khoản ADMIN mới có quyền xóa danh mục game.");
      return;
    }

    try {
      setErrorMessage(null);
      await gameCategoryService.delete(category.id);
      setFeedbackMessage(`Đã xóa danh mục "${category.name}".`);
      await fetchCategories();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể xóa danh mục game.");
      }
    }
  };

  return {
    categories,
    genreChips,
    selectedGenre,
    setSelectedGenre,
    searchKeyword,
    setSearchKeyword,
    sortMode,
    setSortMode,
    showAllExpanded,
    setShowAllExpanded,
    followedIds,
    toggleFollowCategory,
    loading,
    errorMessage,
    feedbackMessage,
    isAuthenticated,
    isAdmin,
    canManageCategories,
    createModalOpen,
    openCreateModal,
    closeCreateModal,
    draftName,
    setDraftName: handleDraftNameChange,
    draftSlug,
    setDraftSlug: handleDraftSlugChange,
    draftIconUrl,
    setDraftIconUrl,
    submitting,
    submitCreateCategory,
    deleteCategory,
    refresh: fetchCategories,
  };
}