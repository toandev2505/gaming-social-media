"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { profileService } from "../models/profile.service";
import { ProfileResponse } from "../models/profile.types";
import { PublicProfileData } from "../views/PublicProfileView";

function parsePositiveInt(value?: string | number | null): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
}

function normalizeUsername(raw: string): string {
  try {
    return decodeURIComponent(raw).replace(/^@/, "").trim();
  } catch {
    return raw.replace(/^@/, "").trim();
  }
}

export function usePublicProfileViewModel(username: string) {
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPublicProfile = useCallback(async () => {
    const cleanUsername = normalizeUsername(username);
    if (!cleanUsername) {
      setProfile(null);
      setErrorMessage("Thiếu username để tải trang cá nhân.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage(null);

      const session = getStoredSession() as {
        user?: {
          id?: number | string;
          accountId?: number | string;
          username?: string;
          role?: string;
        } | null;
      };

      const currentAccountId = parsePositiveInt(
        session?.user?.accountId ?? session?.user?.id
      );

      // Backend nhận username qua /api/v1/profiles/username/{username},
      // tự chuyển về accountId và trả ProfileResponse (có sẵn accountId) về frontend
      const data: ProfileResponse =
        await profileService.getProfileByUsername(cleanUsername);

      const isOwn =
        currentAccountId !== null && currentAccountId === data.accountId;

      const mapped: PublicProfileData = {
        accountId: data.accountId,
        username: cleanUsername,
        displayName: data.displayName ?? undefined,
        role: isOwn ? session?.user?.role : undefined,
        avatarUrl: data.avatarUrl ?? undefined,
        bio: data.bio ?? undefined,
        socialLinks: data.socialLinks ?? undefined,
        favoriteGames: (data.favoriteGames ?? []).map((g) => ({
          id: g.id,
          name: g.name,
        })),
        isOwnProfile: isOwn,
      };

      setProfile(mapped);
    } catch (err) {
      setProfile(null);
      if (err instanceof ApiError) {
        setErrorMessage(
          err.status === 404
            ? "Không tìm thấy hồ sơ người dùng này."
            : err.message
        );
      } else {
        setErrorMessage("Không thể tải thông tin trang cá nhân.");
      }
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadPublicProfile();
  }, [loadPublicProfile]);

  return {
    profile,
    loading,
    errorMessage,
    refresh: loadPublicProfile,
  };
}