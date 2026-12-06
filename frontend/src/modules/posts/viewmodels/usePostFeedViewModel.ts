"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { useTargetInteractionsViewModel } from "@/modules/interactions/viewmodels/useTargetInteractionsViewModel";
import { profileService } from "@/modules/profile/models/profile.service";
import { postService } from "../models/post.service";
import { PostCardVM, PostResponse } from "../models/post.types";

export type PostFeedTab = "for-you" | "following" | "communities" | "latest";

interface ProfileDisplayInfo {
  username?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return "Vừa xong";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Vừa xong";
  const diffMins = Math.max(1, Math.floor((Date.now() - date.getTime()) / 60_000));
  if (diffMins < 60) return `${diffMins} phút trước`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} ngày trước`;
}

function sanitizeImageUrls(urls?: string[] | null): string[] {
  if (!Array.isArray(urls)) return [];
  return urls
    .map((u) => u?.trim())
    .filter((u): u is string => Boolean(u));
}

function resolveAvatarUrl(
  url?: string | null,
  fallbackSeed?: string | null
): string {
  const trimmed = url?.trim();
  if (trimmed) return trimmed;
  const safeSeed = encodeURIComponent(fallbackSeed?.trim() || "leemed-profile");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

function extractProfileFields(res: unknown): {
  accountId?: number;
  info: ProfileDisplayInfo;
} {
  const wrapper = res as { data?: unknown; result?: unknown } | null;
  const raw = (wrapper?.data ?? wrapper?.result ?? res) as {
    accountId?: number | string;
    username?: string | null;
    displayName?: string | null;
    fullName?: string | null;
    name?: string | null;
    avatarUrl?: string | null;
    avatar?: string | null;
  } | null;

  return {
    accountId: raw?.accountId != null ? Number(raw.accountId) : undefined,
    info: {
      username: raw?.username?.trim() || null,
      displayName:
        raw?.displayName?.trim() ||
        raw?.fullName?.trim() ||
        raw?.name?.trim() ||
        null,
      avatarUrl: raw?.avatarUrl?.trim() || raw?.avatar?.trim() || null,
    },
  };
}

function mapToPostCardVM(
  item: PostResponse,
  profileMap: Record<number, ProfileDisplayInfo>
): PostCardVM {
  const imageUrls = sanitizeImageUrls(item.mediaUrls);
  const authorProfile = profileMap[item.accountId];

  const rawHandle =
    authorProfile?.username?.trim() ||
    item.authorUsername?.trim() ||
    String(item.accountId);

  const authorName =
    authorProfile?.displayName?.trim() ||
    item.authorName?.trim() ||
    authorProfile?.username?.trim() ||
    item.authorUsername?.trim() ||
    `Hồ sơ #${item.accountId}`;

  const authorAvatarUrl = resolveAvatarUrl(
    authorProfile?.avatarUrl ?? item.authorAvatarUrl,
    rawHandle
  );

  return {
    id: item.id,
    accountId: item.accountId,
    authorName,
    authorHandle: rawHandle.replace(/^@/, ""),
    authorAvatarUrl,
    communityLabel: item.communityName || "LeeMed",
    content: item.content,
    imageUrls,
    badgeLabel: imageUrls.length > 0 ? "IMAGE" : "POST",
    status: item.status,
    createdAtText: formatRelativeTime(item.createdAt),
    likesCount: item.likesCount ?? 0,
    commentsCount: item.commentsCount ?? 0,
  };
}

export function usePostFeedViewModel(initialPageSize = 10) {
  const [rawPosts, setRawPosts] = useState<PostResponse[]>([]);
  const [profileMap, setProfileMap] = useState<Record<number, ProfileDisplayInfo>>({});
  const fetchedAccountIdsRef = useRef<Set<number>>(new Set());

  const [activeTab, setActiveTab] = useState<PostFeedTab>("for-you");
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(initialPageSize);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  // Composer & auth prompt states (chỉ hỗ trợ ảnh, không có video)
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostCardVM | null>(null);
  const [draftContent, setDraftContent] = useState("");
  const [draftImageUrls, setDraftImageUrls] = useState<string[]>([]);
  const [newImageUrlInput, setNewImageUrlInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const interactions = useTargetInteractionsViewModel("POST");
  const { loadSummaries } = interactions;

  // Chỉ lấy session để biết ai đang đăng nhập / thao tác bài viết
  const session = getStoredSession();
  const sessionUser = session.user as
    | { accountId?: number; id?: number; username?: string | null }
    | null;
  const currentUserId = sessionUser?.accountId ?? sessionUser?.id ?? null;
  const sessionUsername = sessionUser?.username?.trim() || "";
  const isAuthenticated = Boolean(session.token);

  // Lấy profile của user đang đăng nhập
  useEffect(() => {
    if (!isAuthenticated || currentUserId == null) return;

    let cancelled = false;
    profileService
      .getMyProfile()
      .then((res) => {
        if (cancelled) return;
        const { accountId, info } = extractProfileFields(res);
        const targetId = accountId ?? Number(currentUserId);
        fetchedAccountIdsRef.current.add(targetId);
        setProfileMap((prev) => ({
          ...prev,
          [targetId]: {
            ...info,
            username: info.username || sessionUsername || null,
          },
        }));
      })
      .catch(() => {
        // Fallback sang getProfileByAccountId nếu /me lỗi
        profileService
          .getProfileByAccountId(currentUserId)
          .then((res) => {
            if (cancelled) return;
            const { accountId, info } = extractProfileFields(res);
            const targetId = accountId ?? Number(currentUserId);
            fetchedAccountIdsRef.current.add(targetId);
            setProfileMap((prev) => ({
              ...prev,
              [targetId]: {
                ...info,
                username: info.username || sessionUsername || null,
              },
            }));
          })
          .catch(() => {});
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentUserId, sessionUsername]);

  // Lấy profile theo accountId (/api/v1/profiles/{accountId}) cho tất cả bài viết trên feed
  useEffect(() => {
    const accountIdsToFetch = new Set<number>();

    if (currentUserId != null) {
      accountIdsToFetch.add(Number(currentUserId));
    }

    for (const post of rawPosts) {
      if (post.status !== "DELETED" && post.accountId != null) {
        accountIdsToFetch.add(Number(post.accountId));
      }
    }

    const missingIds = Array.from(accountIdsToFetch).filter(
      (id) => Number.isFinite(id) && !fetchedAccountIdsRef.current.has(id)
    );

    if (missingIds.length === 0) return;

    let cancelled = false;

    Promise.allSettled(
      missingIds.map(async (id) => {
        const res = await profileService.getProfileByAccountId(id);
        const { accountId, info } = extractProfileFields(res);
        return {
          requestedId: id,
          resolvedAccountId: accountId ?? id,
          info,
        };
      })
    ).then((results) => {
      if (cancelled) return;
      setProfileMap((prev) => {
        const next = { ...prev };
        for (const r of results) {
          if (r.status === "fulfilled") {
            fetchedAccountIdsRef.current.add(r.value.requestedId);
            fetchedAccountIdsRef.current.add(r.value.resolvedAccountId);
            next[r.value.requestedId] = r.value.info;
            next[r.value.resolvedAccountId] = r.value.info;
          } else {
            console.error("[usePostFeedViewModel] Lỗi tải profile theo accountId:", r.reason);
          }
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [rawPosts, currentUserId]);

  const currentProfile =
    currentUserId != null ? profileMap[Number(currentUserId)] : undefined;

  const currentUsername = currentProfile?.username?.trim() || sessionUsername || "";
  const currentUserName =
    currentProfile?.displayName?.trim() ||
    currentUsername ||
    "Người dùng";
  const currentUserAvatarUrl = resolveAvatarUrl(
    currentProfile?.avatarUrl,
    currentUsername || currentUserName
  );
  const currentUserProfileHref = currentUsername
    ? `/profile/@${encodeURIComponent(currentUsername)}`
    : currentUserId != null
      ? `/profile/${currentUserId}`
      : null;

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await postService.getPosts({
        accountId: selectedAccountId,
        page,
        size,
      });
      const content = data.content ?? [];
      setRawPosts(content);
      setTotalPages(data.totalPages ?? 0);
      setTotalElements(data.totalElements ?? 0);

      void loadSummaries(
        content
          .filter((p) => p.status !== "DELETED")
          .map((p) => ({
            id: p.id,
            initialLikes: p.likesCount ?? 0,
            initialComments: p.commentsCount ?? 0,
            initialShares: 0,
          }))
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải danh sách bài viết.");
      }
    } finally {
      setLoading(false);
    }
  }, [selectedAccountId, page, size, loadSummaries]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const posts = useMemo(() => {
    const visible = rawPosts
      .filter((p) => p.status !== "DELETED")
      .map((item) => mapToPostCardVM(item, profileMap));

    const sorted =
      activeTab === "latest"
        ? [...visible].sort((a, b) => b.id - a.id)
        : visible;

    const q = searchKeyword.trim().toLowerCase();
    if (!q) return sorted;

    return sorted.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.communityLabel.toLowerCase().includes(q)
    );
  }, [rawPosts, activeTab, searchKeyword, profileMap]);

  const closeAuthPrompt = () => {
    setAuthPromptOpen(false);
  };

  const openCreateComposer = (prefillText = "") => {
    if (!isAuthenticated) {
      setAuthPromptOpen(true);
      return;
    }
    setEditingPost(null);
    setDraftContent(prefillText);
    setDraftImageUrls([]);
    setNewImageUrlInput("");
    setErrorMessage(null);
    setComposerOpen(true);
  };

  const openEditComposer = (post: PostCardVM) => {
    setEditingPost(post);
    setDraftContent(post.content);
    setDraftImageUrls(post.imageUrls);
    setNewImageUrlInput("");
    setErrorMessage(null);
    setComposerOpen(true);
  };

  const closeComposer = () => {
    if (submitting) return;
    setComposerOpen(false);
    setEditingPost(null);
    setDraftContent("");
    setDraftImageUrls([]);
    setNewImageUrlInput("");
  };

  const addDraftImageUrl = () => {
    const trimmed = newImageUrlInput.trim();
    if (!trimmed) return;
    setDraftImageUrls((prev) => [...prev, trimmed]);
    setNewImageUrlInput("");
  };

  const removeDraftImageUrl = (index: number) => {
    setDraftImageUrls((prev) => prev.filter((_, idx) => idx !== index));
  };

  const submitPost = async () => {
    setErrorMessage(null);
    setFeedbackMessage(null);

    const trimmedContent = draftContent.trim();
    if (!trimmedContent) {
      setErrorMessage("Nội dung bài viết không được để trống.");
      return;
    }

    const pendingImages = [...draftImageUrls];
    if (newImageUrlInput.trim()) {
      pendingImages.push(newImageUrlInput.trim());
    }

    try {
      setSubmitting(true);
      if (editingPost) {
        await postService.update(editingPost.id, {
          content: trimmedContent,
          mediaUrls: pendingImages,
        });
        setFeedbackMessage("Đã cập nhật bài viết.");
      } else {
        await postService.create({
          content: trimmedContent,
          mediaUrls: pendingImages,
        });
        setFeedbackMessage("Đã đăng bài viết mới.");
      }
      setComposerOpen(false);
      setEditingPost(null);
      setDraftContent("");
      setDraftImageUrls([]);
      setNewImageUrlInput("");
      await fetchPosts();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể lưu bài viết. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const deletePost = async (postId: number) => {
    setErrorMessage(null);
    setFeedbackMessage(null);
    try {
      await postService.delete(postId);
      setFeedbackMessage("Đã xóa bài viết.");
      await fetchPosts();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể xóa bài viết.");
      }
    }
  };

  const filterByAccount = (accountId: number | null) => {
    setPage(0);
    setSelectedAccountId((prev) => (prev === accountId ? null : accountId));
  };

  return {
    posts,
    interactions,
    activeTab,
    setActiveTab,
    selectedAccountId,
    filterByAccount,
    searchKeyword,
    setSearchKeyword,
    page,
    setPage,
    totalPages,
    totalElements,
    loading,
    errorMessage,
    feedbackMessage,
    isAuthenticated,
    currentUserId,
    currentUsername,
    currentUserName,
    currentUserAvatarUrl,
    currentUserProfileHref,
    authPromptOpen,
    closeAuthPrompt,
    composerOpen,
    editingPost,
    draftContent,
    setDraftContent,
    draftImageUrls,
    newImageUrlInput,
    setNewImageUrlInput,
    addDraftImageUrl,
    removeDraftImageUrl,
    openCreateComposer,
    openEditComposer,
    closeComposer,
    submitting,
    submitPost,
    deletePost,
    refresh: fetchPosts,
  };
}