"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { profileService } from "@/modules/profile/models/profile.service";
import { useVideoListViewModel } from "@/modules/videos/viewmodels/useVideoListViewModel";
import { usePostFeedViewModel } from "@/modules/posts/viewmodels/usePostFeedViewModel";

export type HomeFeedTab = "for-you" | "following" | "videos" | "posts" | "live";

export interface LiveChannelItem {
  id: string;
  name: string;
  game: string;
  viewers: string;
  subscribed?: boolean;
}

export interface SuggestedCommunityItem {
  id: number | string;
  name: string;
  membersLabel: string;
}

export const MOCK_LIVE_CHANNELS: LiveChannelItem[] = [
  { id: "shroud", name: "shroud", game: "Counter-Strike 2", viewers: "18.2K", subscribed: true },
  { id: "pokimane", name: "pokimane", game: "VALORANT", viewers: "9.6K", subscribed: true },
  { id: "luality", name: "Luality", game: "Baldur's Gate 3", viewers: "3.1K", subscribed: false },
];

export const DEFAULT_SUGGESTED_COMMUNITIES: SuggestedCommunityItem[] = [
  { id: "val", name: "VALORANT", membersLabel: "86.2K thành viên" },
  { id: "er", name: "Elden Ring", membersLabel: "54.8K thành viên" },
  { id: "mc", name: "Minecraft", membersLabel: "112K thành viên" },
];

function extractFollowingAccountIds(payload: unknown): Set<number> {
  const ids = new Set<number>();
  const wrapper = payload as { data?: unknown; result?: unknown; content?: unknown } | null;
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(wrapper?.content)
      ? wrapper.content
      : Array.isArray((wrapper?.data as { content?: unknown[] })?.content)
        ? (wrapper?.data as { content: unknown[] }).content
        : Array.isArray(wrapper?.data)
          ? wrapper.data
          : Array.isArray(wrapper?.result)
            ? wrapper.result
            : [];

  for (const item of rawList) {
    if (typeof item === "number" || typeof item === "string") {
      const n = Number(item);
      if (Number.isFinite(n) && n > 0) ids.add(n);
      continue;
    }
    const obj = item as {
      accountId?: number | string;
      followingId?: number | string;
      targetAccountId?: number | string;
      id?: number | string;
    } | null;
    const candidate =
      obj?.accountId ?? obj?.followingId ?? obj?.targetAccountId ?? obj?.id;
    if (candidate != null) {
      const n = Number(candidate);
      if (Number.isFinite(n) && n > 0) ids.add(n);
    }
  }

  return ids;
}

export function useHomeFeedViewModel() {
  const [activeTab, setActiveTab] = useState<HomeFeedTab>("for-you");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [followingAccountIds, setFollowingAccountIds] = useState<Set<number>>(new Set());
  const [joinedCommunities, setJoinedCommunities] = useState<Set<string>>(new Set());
  const [greetingName, setGreetingName] = useState("bạn");

  const videoVM = useVideoListViewModel(6);
  const postVM = usePostFeedViewModel(6);

  const session = getStoredSession();
  const sessionUser = session.user as
    | { accountId?: number; id?: number; username?: string | null; displayName?: string | null }
    | null;
  const currentUserId = sessionUser?.accountId ?? sessionUser?.id ?? null;
  const isAuthenticated = Boolean(session.token);

  useEffect(() => {
    const fallback =
      sessionUser?.displayName?.trim() ||
      sessionUser?.username?.trim()?.replace(/^@/, "") ||
      "bạn";
    setGreetingName(fallback);

    if (!isAuthenticated || currentUserId == null) return;

    let cancelled = false;

    profileService
      .getMyProfile()
      .then((res) => {
        if (cancelled) return;
        const wrapper = res as { data?: unknown; result?: unknown } | null;
        const raw = (wrapper?.data ?? wrapper?.result ?? res) as {
          displayName?: string | null;
          username?: string | null;
        } | null;
        const name = raw?.displayName?.trim() || raw?.username?.trim();
        if (name) setGreetingName(name);
      })
      .catch(() => {});

    // Thử lấy danh sách người đang follow nếu profileService có hỗ trợ
    const svc = profileService as unknown as {
      getFollowing?: (accountId: number, page?: number, size?: number) => Promise<unknown>;
    };
    if (typeof svc.getFollowing === "function") {
      svc
        .getFollowing(Number(currentUserId), 0, 100)
        .then((res) => {
          if (cancelled) return;
          setFollowingAccountIds(extractFollowingAccountIds(res));
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentUserId, sessionUser?.displayName, sessionUser?.username]);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchKeyword(value);
      videoVM.setSearchKeyword(value);
      postVM.setSearchKeyword(value);
    },
    [videoVM, postVM]
  );

  const toggleJoinCommunity = useCallback((name: string) => {
    setJoinedCommunities((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);

  const filteredVideos = useMemo(() => {
    let items = videoVM.feedVideos;
    if (activeTab === "following" && followingAccountIds.size > 0) {
      const matched = items.filter((v) => {
        const raw = v as unknown as { creatorId?: number | string };
        const cid = raw.creatorId != null ? Number(raw.creatorId) : null;
        return cid != null && followingAccountIds.has(cid);
      });
      if (matched.length > 0) items = matched;
    }
    return items;
  }, [videoVM.feedVideos, activeTab, followingAccountIds]);

  const filteredPosts = useMemo(() => {
    let items = postVM.posts;
    if (activeTab === "following" && followingAccountIds.size > 0) {
      const matched = items.filter((p) => followingAccountIds.has(Number(p.accountId)));
      if (matched.length > 0) items = matched;
    }
    return items;
  }, [postVM.posts, activeTab, followingAccountIds]);

  const suggestedCommunities = useMemo<SuggestedCommunityItem[]>(() => {
    if (videoVM.categories.length === 0) {
      return DEFAULT_SUGGESTED_COMMUNITIES;
    }
    return videoVM.categories.slice(0, 4).map((cat) => ({
      id: cat.id,
      name: cat.name,
      membersLabel: "Cộng đồng game",
    }));
  }, [videoVM.categories]);

  const refreshAll = useCallback(() => {
    void videoVM.refresh();
    void postVM.refresh();
  }, [videoVM, postVM]);

  return {
    greetingName,
    activeTab,
    setActiveTab,
    searchKeyword,
    handleSearchChange,
    videoVM,
    postVM,
    filteredVideos,
    filteredPosts,
    suggestedCommunities,
    joinedCommunities,
    toggleJoinCommunity,
    refreshAll,
  };
}