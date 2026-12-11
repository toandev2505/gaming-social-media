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

  // Admin modal states (cho @PreAuthorize("hasRole('ADMIN')"))
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [draftIconUrl, setDraftIconUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const session = getStoredSession();
  const sessionUser = session.user as
    | { role?: string; roles?: string[] }
    | null;
  const isAuthenticated = Boolean(session.token);
  const isAdmin = Boolean(
    sessionUser?.role?.includes("ADMIN") ||
      sessionUser?.roles?.some((r) => r.includes("ADMIN"))
  );

  // Đọc danh sách danh mục đã theo dõi từ localStorage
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

  const openCreateModal = () => {
    setDraftName("");
    setDraftSlug("");
    setDraftIconUrl("");
    setErrorMessage(null);
    setCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    if (submitting) return;
    setCreateModalOpen(false);
  };

  const submitCreateCategory = async () => {
    const trimmedName = draftName.trim();
    if (!trimmedName) {
      setErrorMessage("Tên danh mục game không được để trống.");
      return;
    }

    const generatedSlug =
      draftSlug.trim() ||
      trimmedName
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

    try {
      setSubmitting(true);
      setErrorMessage(null);
      await gameCategoryService.create({
        name: trimmedName,
        slug: generatedSlug,
        iconUrl: draftIconUrl.trim() || undefined,
        status: true,
      });
      setCreateModalOpen(false);
      setFeedbackMessage(`Đã tạo danh mục "${trimmedName}".`);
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
    createModalOpen,
    openCreateModal,
    closeCreateModal,
    draftName,
    setDraftName,
    draftSlug,
    setDraftSlug,
    draftIconUrl,
    setDraftIconUrl,
    submitting,
    submitCreateCategory,
    deleteCategory,
    refresh: fetchCategories,
  };
}