"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { AuthSessionUser } from "@/modules/auth/models/auth.types";
import { AUTH_USER_KEY } from "@/modules/auth/viewmodels/useLoginViewModel";
import { profileService } from "../models/profile.service";
import {
  GameCategorySummary,
  ProfileResponse,
  UpdateProfileRequest,
} from "../models/profile.types";

export type SettingsTab = "general" | "security" | "bank";

function readSessionUser(): AuthSessionUser | null {
  if (typeof window === "undefined") return null;
  const raw =
    window.localStorage.getItem(AUTH_USER_KEY) ||
    window.sessionStorage.getItem(AUTH_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthSessionUser;
  } catch {
    return null;
  }
}

function normalizeGames(
  rawProfile: unknown,
  categories: GameCategorySummary[]
): GameCategorySummary[] {
  const obj =
    rawProfile && typeof rawProfile === "object"
      ? (rawProfile as Record<string, unknown>)
      : null;

  const wrapper =
    obj?.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : obj?.result && typeof obj.result === "object"
        ? (obj.result as Record<string, unknown>)
        : obj;

  const rawList =
    (Array.isArray(wrapper?.favoriteGames) && wrapper.favoriteGames) ||
    (Array.isArray(wrapper?.games) && wrapper.games) ||
    (Array.isArray(wrapper?.gameCategories) && wrapper.gameCategories) ||
    (Array.isArray(wrapper?.favoriteGameIds) && wrapper.favoriteGameIds) ||
    [];

  const catById = new Map<number, GameCategorySummary>();
  const catBySlug = new Map<string, GameCategorySummary>();
  const catByName = new Map<string, GameCategorySummary>();

  for (const c of categories) {
    if (!c) continue;
    if (typeof c.id === "number" && Number.isFinite(c.id)) {
      catById.set(c.id, c);
    }
    if (typeof c.slug === "string" && c.slug.trim()) {
      catBySlug.set(c.slug.trim().toLowerCase(), c);
    }
    if (typeof c.name === "string" && c.name.trim()) {
      catByName.set(c.name.trim().toLowerCase(), c);
    }
  }

  const list: GameCategorySummary[] = [];
  const seenKeys = new Set<string>();

  for (const item of rawList) {
    if (typeof item === "number" || typeof item === "string") {
      const id = Number(item);
      if (!Number.isFinite(id) || id <= 0) continue;
      const dedupeKey = `id:${id}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      const matched = catById.get(id);
      list.push(
        matched ?? {
          id,
          name: `Game #${id}`,
        }
      );
      continue;
    }

    if (item && typeof item === "object") {
      const g = item as Record<string, unknown>;
      const rawId = g.id ?? g.gameId ?? g.categoryId;
      const parsedId =
        rawId !== null && rawId !== undefined && rawId !== ""
          ? Number(rawId)
          : NaN;

      const slugStr =
        typeof g.slug === "string" && g.slug.trim()
          ? g.slug.trim().toLowerCase()
          : "";
      const nameStr =
        (typeof g.name === "string" && g.name.trim()) ||
        (typeof g.title === "string" && g.title.trim()) ||
        "";

      const matched =
        (Number.isFinite(parsedId) && parsedId > 0
          ? catById.get(parsedId)
          : undefined) ||
        (slugStr ? catBySlug.get(slugStr) : undefined) ||
        (nameStr ? catByName.get(nameStr.toLowerCase()) : undefined);

      const resolvedId =
        Number.isFinite(parsedId) && parsedId > 0
          ? parsedId
          : typeof matched?.id === "number" && matched.id > 0
            ? matched.id
            : null;

      const resolvedName =
        nameStr ||
        matched?.name ||
        (slugStr ? slugStr : "") ||
        (resolvedId ? `Game #${resolvedId}` : "");

      if (!resolvedName && resolvedId === null) continue;

      const dedupeKey =
        resolvedId !== null
          ? `id:${resolvedId}`
          : `slugOrName:${slugStr || resolvedName.toLowerCase()}`;
      if (seenKeys.has(dedupeKey)) continue;
      seenKeys.add(dedupeKey);

      list.push({
        id: resolvedId as number,
        name: resolvedName,
        slug: slugStr || matched?.slug,
        iconUrl:
          typeof g.iconUrl === "string" ? g.iconUrl : matched?.iconUrl ?? null,
        status:
          typeof g.status === "boolean" ? g.status : matched?.status,
      });
    }
  }

  return list;
}

export function useProfileSettingsViewModel() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [sessionUser, setSessionUser] = useState<AuthSessionUser | null>(null);
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [availableGames, setAvailableGames] = useState<GameCategorySummary[]>([]);

  // Form states khớp UpdateProfileRequest
  const [displayName, setDisplayName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [socialLinks, setSocialLinks] = useState("");
  const [favoriteGames, setFavoriteGames] = useState<GameCategorySummary[]>([]);
  const [selectingGame, setSelectingGame] = useState(false);

  // Local UI preferences (hiển thị trên giao diện)
  const [country, setCountry] = useState("Vietnam");
  const [language, setLanguage] = useState("English");
  const [timezone, setTimezone] = useState("UTC +07:00");
  const [showFollowingList, setShowFollowingList] = useState(true);
  const [emailCreatorUpdates, setEmailCreatorUpdates] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(false);

  // Status states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const applyProfileToForm = useCallback(
    (
      data: ProfileResponse,
      userFallback: AuthSessionUser | null,
      categories: GameCategorySummary[],
      fallbackGames?: GameCategorySummary[]
    ) => {
      setProfile(data);
      setDisplayName(data.displayName ?? userFallback?.username ?? "");
      setAvatarUrl(data.avatarUrl ?? "");
      setBio(data.bio ?? "");
      setSocialLinks(data.socialLinks ?? "");

      const normalized = normalizeGames(data, categories);
      if (normalized.length > 0 || fallbackGames === undefined) {
        setFavoriteGames(normalized);
      } else {
        setFavoriteGames(fallbackGames);
      }
    },
    []
  );

  const fetchInitialData = useCallback(async () => {
    const currentSession = readSessionUser();
    setSessionUser(currentSession);

    try {
      setLoading(true);
      setErrorMessage(null);

      const [profileData, categories] = await Promise.all([
        profileService.getMyProfile(),
        profileService.getAllGameCategories().catch(() => []),
      ]);

      const validCategories = (categories ?? []).filter(
        (c) => c && typeof c.id === "number" && Number.isFinite(c.id)
      );
      setAvailableGames(validCategories);
      applyProfileToForm(profileData, currentSession, validCategories);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải thông tin hồ sơ.");
      }
    } finally {
      setLoading(false);
    }
  }, [applyProfileToForm]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleAddGameById = (gameId: number) => {
    const found = availableGames.find((g) => g.id === gameId);
    if (!found) return;
    if (!favoriteGames.some((g) => g.id === gameId)) {
      setFavoriteGames((prev) => [...prev, found]);
    }
    setSelectingGame(false);
  };

  const handleRemoveGame = (gameId: number) => {
    setFavoriteGames((prev) => prev.filter((item) => item.id !== gameId));
  };

  const handleCancel = () => {
    if (profile) {
      applyProfileToForm(profile, sessionUser, availableGames);
    }
    setSelectingGame(false);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleSave = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setErrorMessage("Tên hiển thị không được để trống.");
      return;
    }
    if (trimmedName.length > 100) {
      setErrorMessage("Tên hiển thị tối đa 100 ký tự.");
      return;
    }
    if (avatarUrl.trim().length > 500) {
      setErrorMessage("Link avatar tối đa 500 ký tự.");
      return;
    }
    if (bio.trim().length > 500) {
      setErrorMessage("Tiểu sử tối đa 500 ký tự.");
      return;
    }

    const validGameIds = favoriteGames
      .map((g) => g.id)
      .filter((id): id is number => typeof id === "number" && id > 0);

    const payload: UpdateProfileRequest = {
      displayName: trimmedName,
      avatarUrl: avatarUrl.trim() || null,
      bio: bio.trim() || null,
      socialLinks: socialLinks.trim() || null,
      favoriteGameIds: validGameIds,
    };

    try {
      setSaving(true);
      const updated = await profileService.updateMyProfile(payload);
      applyProfileToForm(
        updated,
        sessionUser,
        availableGames,
        validGameIds.length === 0 && favoriteGames.length === 0
          ? []
          : favoriteGames
      );
      setSuccessMessage("Đã lưu thay đổi hồ sơ thành công.");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể lưu thay đổi hồ sơ. Vui lòng thử lại.");
      }
    } finally {
      setSaving(false);
    }
  };

  const unselectedGames = availableGames.filter(
    (g) =>
      !favoriteGames.some(
        (selected) =>
          (selected.id != null && selected.id === g.id) ||
          (selected.slug &&
            g.slug &&
            selected.slug.toLowerCase() === g.slug.toLowerCase()) ||
          selected.name.toLowerCase() === g.name.toLowerCase()
      )
  );

  return {
    activeTab,
    setActiveTab,
    sessionUser,
    profile,
    displayName,
    setDisplayName,
    avatarUrl,
    setAvatarUrl,
    bio,
    setBio,
    socialLinks,
    setSocialLinks,
    favoriteGames,
    unselectedGames,
    selectingGame,
    setSelectingGame,
    handleAddGameById,
    handleRemoveGame,
    country,
    setCountry,
    language,
    setLanguage,
    timezone,
    setTimezone,
    showFollowingList,
    setShowFollowingList,
    emailCreatorUpdates,
    setEmailCreatorUpdates,
    showOnlineStatus,
    setShowOnlineStatus,
    loading,
    saving,
    errorMessage,
    successMessage,
    handleCancel,
    handleSave,
  };
}