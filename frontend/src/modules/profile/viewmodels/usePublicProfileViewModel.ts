"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { postService } from "@/modules/posts/models/post.service";
import { PostResponse } from "@/modules/posts/models/post.types";
import { videoService } from "@/modules/videos/models/video.service";
import { VideoResponse } from "@/modules/videos/models/video.types";
import { profileService } from "../models/profile.service";
import { FollowUserItemResponse, ProfileResponse } from "../models/profile.types";
import { PublicProfileData } from "../views/PublicProfileView";

function parsePositiveInt(value: unknown): number | null {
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

function parseJsonSafe(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function extractUserFields(obj: Record<string, unknown> | null): {
  accountId: number | null;
  username: string;
  role?: string;
} {
  if (!obj) return { accountId: null, username: "" };

  const nestedUser =
    obj.user && typeof obj.user === "object"
      ? (obj.user as Record<string, unknown>)
      : null;
  const nestedData =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : null;
  const target = nestedUser ?? nestedData ?? obj;

  const accountId =
    parsePositiveInt(target.accountId) ??
    parsePositiveInt(target.id) ??
    parsePositiveInt(target.userId) ??
    parsePositiveInt(target.sub) ??
    parsePositiveInt(obj.accountId) ??
    parsePositiveInt(obj.id) ??
    null;

  const rawUsername =
    (typeof target.username === "string" && target.username) ||
    (typeof obj.username === "string" && obj.username) ||
    "";

  const rawRole =
    (typeof target.role === "string" && target.role) ||
    (typeof obj.role === "string" && obj.role) ||
    undefined;

  return {
    accountId,
    username: rawUsername ? normalizeUsername(rawUsername) : "",
    role: rawRole,
  };
}

function resolveSessionUser(session: ReturnType<typeof getStoredSession>): {
  accountId: number | null;
  username: string;
  role: string;
} {
  const fromSession = extractUserFields(
    session.user as Record<string, unknown> | null
  );

  let fallback = {
    accountId: null as number | null,
    username: "",
    role: undefined as string | undefined,
  };
  if (typeof window !== "undefined") {
    const ssUser = parseJsonSafe(sessionStorage.getItem("leemed_user"));
    const lsUser = parseJsonSafe(localStorage.getItem("user"));
    const f1 = extractUserFields(ssUser);
    const f2 = extractUserFields(lsUser);
    fallback = {
      accountId: f1.accountId ?? f2.accountId,
      username: f1.username || f2.username,
      role: f1.role ?? f2.role,
    };
  }

  return {
    accountId: fromSession.accountId ?? fallback.accountId,
    username: fromSession.username || fallback.username,
    role: session.role || fromSession.role || fallback.role || "",
  };
}

function extractItemId(item: FollowUserItemResponse): number | null {
  const raw = item as FollowUserItemResponse & {
    id?: number | string;
    userId?: number | string;
    followerId?: number | string;
    followingId?: number | string;
  };
  return (
    parsePositiveInt(raw.accountId) ??
    parsePositiveInt(raw.id) ??
    parsePositiveInt(raw.userId) ??
    parsePositiveInt(raw.followerId) ??
    parsePositiveInt(raw.followingId) ??
    null
  );
}

export function usePublicProfileViewModel(username: string) {
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [posts, setPosts] = useState<PostResponse[]>([]);
  const [videos, setVideos] = useState<VideoResponse[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followSubmitting, setFollowSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [followError, setFollowError] = useState<string | null>(null);

  const loadPublicProfile = useCallback(async () => {
    const cleanUsername = normalizeUsername(username);
    if (!cleanUsername) {
      setProfile(null);
      setPosts([]);
      setVideos([]);
      setErrorMessage("Thiếu username để tải trang cá nhân.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMessage(null);
      setFollowError(null);

      const currentUser = resolveSessionUser(getStoredSession());
      const currentAccountId = currentUser.accountId;
      const sessionUsername = currentUser.username;

      const data: ProfileResponse =
        await profileService.getProfileByUsername(cleanUsername);
      const rawData = data as ProfileResponse & {
        id?: number | string;
        status?: string | null;
        accountStatus?: string | null;
        isBanned?: boolean;
        banned?: boolean;
      };

      const targetId =
        parsePositiveInt(rawData.accountId) ?? Number(rawData.accountId);
      const isOwn =
        (currentAccountId !== null && currentAccountId === targetId) ||
        (Boolean(sessionUsername) &&
          sessionUsername.toLowerCase() === cleanUsername.toLowerCase());

      let followersCount = 0;
      let followingCount = 0;
      let followingItems: FollowUserItemResponse[] = [];
      let currentlyFollowing = false;
      let loadedPosts: PostResponse[] = [];
      let loadedVideos: VideoResponse[] = [];

      if (Number.isFinite(targetId) && targetId > 0) {
        const [
          followersPage,
          followingPage,
          myFollowingPage,
          postsPage,
          videosPage,
        ] = await Promise.all([
          profileService.getFollowers(targetId, 0, 50).catch(() => null),
          profileService.getFollowing(targetId, 0, 20).catch(() => null),
          !isOwn && currentAccountId !== null
            ? profileService.getFollowing(currentAccountId, 0, 100).catch(() => null)
            : Promise.resolve(null),
          postService.getPosts({ accountId: targetId, page: 0, size: 10 }).catch(() => null),
          videoService.getVideos({ creatorId: targetId, page: 0, size: 10 }).catch(() => null),
        ]);

        if (followersPage) {
          followersCount = Number(followersPage.totalElements ?? 0);
          if (!isOwn) {
            currentlyFollowing = followersPage.content.some((item) => {
              const itemId = extractItemId(item);
              if (currentAccountId !== null && itemId === currentAccountId) {
                return true;
              }
              const itemHandle = item.username
                ? normalizeUsername(item.username)
                : "";
              return (
                Boolean(sessionUsername) &&
                Boolean(itemHandle) &&
                itemHandle.toLowerCase() === sessionUsername.toLowerCase()
              );
            });
          }
        }

        if (!isOwn && !currentlyFollowing && myFollowingPage?.content) {
          currentlyFollowing = myFollowingPage.content.some((item) => {
            const itemId = extractItemId(item);
            if (itemId === targetId) return true;
            const itemHandle = item.username
              ? normalizeUsername(item.username)
              : "";
            return (
              Boolean(itemHandle) &&
              itemHandle.toLowerCase() === cleanUsername.toLowerCase()
            );
          });
        }

        if (followingPage) {
          followingCount = Number(followingPage.totalElements ?? 0);
          followingItems = followingPage.content;
        }

        loadedPosts = (postsPage?.content ?? []).filter(
          (p) => (p.status ?? "").toUpperCase() !== "DELETED"
        );
        loadedVideos = (videosPage?.content ?? []).filter(
          (v) => (v.status ?? "").toUpperCase() !== "DELETED"
        );
      }

      setIsFollowing(currentlyFollowing);
      setPosts(loadedPosts);
      setVideos(loadedVideos);

      const resolvedRole =
        rawData.role ??
        (rawData.isCreator ? "CREATOR" : undefined) ??
        (isOwn ? currentUser.role || undefined : undefined);

      const mapped: PublicProfileData = {
        id: rawData.id,
        accountId: rawData.accountId,
        username: cleanUsername,
        displayName: rawData.displayName ?? undefined,
        role: resolvedRole,
        status: rawData.status ?? rawData.accountStatus ?? undefined,
        isBanned: rawData.isBanned ?? rawData.banned ?? undefined,
        avatarUrl: rawData.avatarUrl ?? undefined,
        bio: rawData.bio ?? undefined,
        socialLinks: rawData.socialLinks ?? undefined,
        favoriteGames: (rawData.favoriteGames ?? []).map((g) => ({
          id: g.id,
          name: g.name,
        })),
        followersCount,
        followingCount,
        followingCreators: followingItems.map((item) => ({
          username: item.username || String(item.accountId),
          displayName: item.displayName ?? undefined,
          avatarUrl: item.avatarUrl ?? undefined,
        })),
        isOwnProfile: isOwn,
      };

      setProfile(mapped);
    } catch (err) {
      setProfile(null);
      setPosts([]);
      setVideos([]);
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

  const toggleFollow = useCallback(async () => {
    const targetId = parsePositiveInt(profile?.accountId);
    if (!targetId || followSubmitting) return;

    const currentUser = resolveSessionUser(getStoredSession());
    const currentAccountId = currentUser.accountId;
    const sessionUsername = currentUser.username;
    const targetUsername = profile?.username
      ? normalizeUsername(profile.username)
      : "";

    const isSelf =
      Boolean(profile?.isOwnProfile) ||
      (currentAccountId !== null && currentAccountId === targetId) ||
      (Boolean(sessionUsername) &&
        Boolean(targetUsername) &&
        sessionUsername.toLowerCase() === targetUsername.toLowerCase());

    if (isSelf) {
      setFollowError("Bạn không thể tự theo dõi chính mình.");
      return;
    }

    try {
      setFollowSubmitting(true);
      setFollowError(null);

      const wasFollowing = isFollowing;
      const res = wasFollowing
        ? await profileService.unfollow(targetId)
        : await profileService.follow(targetId);

      const nextFollowing =
        typeof res?.following === "boolean" ? res.following : !wasFollowing;

      setIsFollowing(nextFollowing);
      setProfile((prev) => {
        if (!prev) return prev;
        const currentCount = Number(prev.followersCount ?? 0);
        const safeCurrent = Number.isFinite(currentCount) ? currentCount : 0;

        if (nextFollowing === wasFollowing) {
          return { ...prev, followersCount: safeCurrent };
        }

        const delta = nextFollowing ? 1 : -1;
        return {
          ...prev,
          followersCount: Math.max(0, safeCurrent + delta),
        };
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setFollowError(err.message);
      } else {
        setFollowError("Không thể cập nhật trạng thái theo dõi.");
      }
    } finally {
      setFollowSubmitting(false);
    }
  }, [
    profile?.accountId,
    profile?.isOwnProfile,
    profile?.username,
    isFollowing,
    followSubmitting,
  ]);

  return {
    profile,
    posts,
    videos,
    isFollowing,
    followSubmitting,
    followError,
    toggleFollow,
    loading,
    errorMessage,
    refresh: loadPublicProfile,
  };
}