"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { AuthSessionUser } from "@/modules/auth/models/auth.types";
import { profileService } from "@/modules/profile/models/profile.service";
import { interactionService } from "../models/interaction.service";
import {
  InteractionCommentVM,
  InteractionResponse,
  InteractionSummaryResponse,
  InteractionSummaryVM,
  InteractionTargetType,
} from "../models/interaction.types";

interface CommentProfileInfo {
  username?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
}

type SessionUserLike =
  | (AuthSessionUser & {
      accountId?: number | string | null;
      id?: number | string | null;
      displayName?: string | null;
      fullName?: string | null;
      name?: string | null;
      username?: string | null;
      userName?: string | null;
      avatarUrl?: string | null;
      avatar?: string | null;
    })
  | null;

type CommentRawLike = InteractionResponse & {
  displayName?: string | null;
  fullName?: string | null;
  userName?: string | null;
  username?: string | null;
  authorHandle?: string | null;
  avatarUrl?: string | null;
  userAvatarUrl?: string | null;
  avatar?: string | null;
};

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

function normalizeSummary(
  raw?: InteractionSummaryResponse | null,
  fallbackLikes = 0,
  fallbackComments = 0,
  fallbackShares = 0
): InteractionSummaryVM {
  return {
    likesCount: raw?.likesCount ?? raw?.likeCount ?? fallbackLikes,
    commentsCount: raw?.commentsCount ?? raw?.commentCount ?? fallbackComments,
    sharesCount: raw?.sharesCount ?? raw?.shareCount ?? fallbackShares,
    isLiked: Boolean(raw?.liked ?? raw?.isLiked ?? raw?.likedByCurrentUser ?? false),
  };
}

function buildDicebearAvatar(seed?: string | null): string {
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-commenter");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

function extractProfileInfo(res: unknown): {
  accountId?: number;
  info: CommentProfileInfo;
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

  const numericId =
    raw?.accountId != null && Number.isFinite(Number(raw.accountId))
      ? Number(raw.accountId)
      : undefined;

  return {
    accountId: numericId,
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

function mapToCommentVM(
  item: CommentRawLike,
  profileMap: Record<number, CommentProfileInfo>,
  currentUser?: SessionUserLike
): InteractionCommentVM {
  const numericAccountId =
    item.accountId != null && Number.isFinite(Number(item.accountId))
      ? Number(item.accountId)
      : null;
  const profile =
    numericAccountId != null ? profileMap[numericAccountId] : undefined;

  const isCurrentUser =
    currentUser != null &&
    numericAccountId != null &&
    (Number(currentUser.accountId) === numericAccountId ||
      Number(currentUser.id) === numericAccountId);

  const sessionName = isCurrentUser
    ? currentUser?.displayName?.trim() ||
      currentUser?.fullName?.trim() ||
      currentUser?.name?.trim() ||
      currentUser?.username?.trim() ||
      currentUser?.userName?.trim() ||
      ""
    : "";

  const resolvedUsername = (
    profile?.username?.trim() ||
    item.authorUsername?.trim() ||
    item.username?.trim() ||
    item.userName?.trim() ||
    item.authorHandle?.trim() ||
    ""
  ).replace(/^@/, "");

  const authorName =
    profile?.displayName?.trim() ||
    item.authorName?.trim() ||
    item.displayName?.trim() ||
    item.fullName?.trim() ||
    resolvedUsername ||
    sessionName ||
    (numericAccountId != null ? `Hồ sơ #${numericAccountId}` : "Người dùng");

  const sessionAvatar = isCurrentUser
    ? currentUser?.avatarUrl?.trim() || currentUser?.avatar?.trim() || ""
    : "";

  const rawAvatar =
    profile?.avatarUrl?.trim() ||
    item.authorAvatarUrl?.trim() ||
    item.avatarUrl?.trim() ||
    item.userAvatarUrl?.trim() ||
    item.avatar?.trim() ||
    sessionAvatar;

  const seed =
    resolvedUsername ||
    (numericAccountId != null ? `profile-${numericAccountId}` : authorName);

  return {
    id: item.id,
    accountId: item.accountId,
    authorName,
    authorAvatarUrl: rawAvatar || buildDicebearAvatar(seed),
    content: item.content ?? "",
    createdAtText: formatRelativeTime(item.createdAt),
  };
}

export function useTargetInteractionsViewModel(targetType: InteractionTargetType) {
  const [summaries, setSummaries] = useState<Record<number, InteractionSummaryVM>>({});
  const [commentsMap, setCommentsMap] = useState<Record<number, InteractionCommentVM[]>>({});
  const [profileMap, setProfileMap] = useState<Record<number, CommentProfileInfo>>({});
  const fetchedAccountIdsRef = useRef<Set<number>>(new Set());

  const [openCommentsMap, setOpenCommentsMap] = useState<Record<number, boolean>>({});
  const [loadingCommentsMap, setLoadingCommentsMap] = useState<Record<number, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [submittingCommentMap, setSubmittingCommentMap] = useState<Record<number, boolean>>({});
  const [likingMap, setLikingMap] = useState<Record<number, boolean>>({});
  const [sharingMap, setSharingMap] = useState<Record<number, boolean>>({});

  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentDraft, setEditingCommentDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const session = getStoredSession();
  const rawUser = session.user as SessionUserLike;
  const rawCurrentId = rawUser?.accountId ?? rawUser?.id ?? null;
  const currentUserId =
    typeof rawCurrentId === "number"
      ? rawCurrentId
      : typeof rawCurrentId === "string" &&
          rawCurrentId.trim() !== "" &&
          Number.isFinite(Number(rawCurrentId))
        ? Number(rawCurrentId)
        : null;
  const isAuthenticated = Boolean(session.token);

  const ensureProfilesForAccountIds = useCallback(
    async (rawAccountIds: Array<number | string | null | undefined>) => {
      const uniqueIds = Array.from(
        new Set(
          rawAccountIds
            .map((id) => (id != null ? Number(id) : NaN))
            .filter((id) => Number.isFinite(id) && id > 0)
        )
      );

      const missingIds = uniqueIds.filter(
        (id) => !fetchedAccountIdsRef.current.has(id)
      );
      if (missingIds.length === 0) return;

      for (const id of missingIds) {
        fetchedAccountIdsRef.current.add(id);
      }

      const results = await Promise.allSettled(
        missingIds.map(async (id) => {
          const res = await profileService.getProfileByAccountId(id);
          const extracted = extractProfileInfo(res);
          return {
            requestedId: id,
            resolvedId: extracted.accountId ?? id,
            info: extracted.info,
          };
        })
      );

      setProfileMap((prev) => {
        const next = { ...prev };
        for (const r of results) {
          if (r.status === "fulfilled") {
            fetchedAccountIdsRef.current.add(r.value.resolvedId);
            next[r.value.requestedId] = r.value.info;
            next[r.value.resolvedId] = r.value.info;
          }
        }
        return next;
      });
    },
    []
  );

  // Tự lấy profile của user hiện tại khi đã đăng nhập
  useEffect(() => {
    if (!isAuthenticated || currentUserId == null) return;

    let cancelled = false;
    profileService
      .getMyProfile()
      .then((res) => {
        if (cancelled) return;
        const { accountId, info } = extractProfileInfo(res);
        const targetId = accountId ?? Number(currentUserId);
        fetchedAccountIdsRef.current.add(targetId);
        setProfileMap((prev) => ({
          ...prev,
          [targetId]: {
            ...info,
            username:
              info.username ||
              rawUser?.username?.trim() ||
              rawUser?.userName?.trim() ||
              null,
          },
        }));
      })
      .catch(() => {
        void ensureProfilesForAccountIds([currentUserId]);
      });

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, currentUserId, rawUser?.username, rawUser?.userName, ensureProfilesForAccountIds]);

  // Khi profileMap cập nhật, tự map lại tên & avatar cho các bình luận đã tải
  useEffect(() => {
    setCommentsMap((prev) => {
      let changed = false;
      const next: Record<number, InteractionCommentVM[]> = {};

      for (const [key, list] of Object.entries(prev)) {
        const targetKey = Number(key);
        const updatedList = list.map((comment) => {
          const profile = profileMap[Number(comment.accountId)];
          if (!profile) return comment;

          const resolvedUsername = (profile.username?.trim() || "").replace(/^@/, "");
          const nextName =
            profile.displayName?.trim() ||
            resolvedUsername ||
            comment.authorName;
          const nextAvatar =
            profile.avatarUrl?.trim() ||
            buildDicebearAvatar(
              resolvedUsername || `profile-${comment.accountId}`
            );

          if (
            nextName !== comment.authorName ||
            nextAvatar !== comment.authorAvatarUrl
          ) {
            changed = true;
            return {
              ...comment,
              authorName: nextName,
              authorAvatarUrl: nextAvatar,
            };
          }
          return comment;
        });
        next[targetKey] = updatedList;
      }

      return changed ? next : prev;
    });
  }, [profileMap]);

  const loadSummaries = useCallback(
    async (
      targets: {
        id: number;
        initialLikes?: number;
        initialComments?: number;
        initialShares?: number;
      }[]
    ) => {
      if (targets.length === 0) return;

      const results = await Promise.allSettled(
        targets.map(async (t) => {
          const res = await interactionService.getSummary(targetType, t.id);
          return {
            id: t.id,
            summary: normalizeSummary(
              res,
              t.initialLikes ?? 0,
              t.initialComments ?? 0,
              t.initialShares ?? 0
            ),
          };
        })
      );

      setSummaries((prev) => {
        const next = { ...prev };
        for (const r of results) {
          if (r.status === "fulfilled") {
            next[r.value.id] = r.value.summary;
          }
        }
        return next;
      });
    },
    [targetType]
  );

  const toggleLike = async (targetId: number) => {
    if (!isAuthenticated) {
      setErrorMessage("Vui lòng đăng nhập để thích nội dung.");
      return;
    }
    if (likingMap[targetId]) return;

    try {
      setErrorMessage(null);
      setLikingMap((prev) => ({ ...prev, [targetId]: true }));
      const updated = await interactionService.toggleLike({ targetType, targetId });
      setSummaries((prev) => ({
        ...prev,
        [targetId]: normalizeSummary(
          updated,
          prev[targetId]?.likesCount ?? 0,
          prev[targetId]?.commentsCount ?? 0,
          prev[targetId]?.sharesCount ?? 0
        ),
      }));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể cập nhật lượt thích."
      );
    } finally {
      setLikingMap((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const fetchComments = async (targetId: number) => {
    try {
      setLoadingCommentsMap((prev) => ({ ...prev, [targetId]: true }));
      const res = await interactionService.getComments(targetType, targetId, 0, 20);
      const activeItems = (res.content ?? []).filter(
        (c) => c.status !== "DELETED"
      ) as CommentRawLike[];

      void ensureProfilesForAccountIds(activeItems.map((c) => c.accountId));

      const list = activeItems.map((c) =>
        mapToCommentVM(c, profileMap, rawUser)
      );
      setCommentsMap((prev) => ({ ...prev, [targetId]: list }));
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể tải bình luận."
      );
    } finally {
      setLoadingCommentsMap((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const toggleComments = async (targetId: number) => {
    const nextOpen = !openCommentsMap[targetId];
    setOpenCommentsMap((prev) => ({ ...prev, [targetId]: nextOpen }));
    if (nextOpen && !commentsMap[targetId]) {
      await fetchComments(targetId);
    }
  };

  const setCommentInput = (targetId: number, value: string) => {
    setCommentInputs((prev) => ({ ...prev, [targetId]: value }));
  };

  const addComment = async (targetId: number) => {
    if (!isAuthenticated) {
      setErrorMessage("Vui lòng đăng nhập để bình luận.");
      return;
    }
    const content = (commentInputs[targetId] ?? "").trim();
    if (!content || submittingCommentMap[targetId]) return;

    try {
      setErrorMessage(null);
      setSubmittingCommentMap((prev) => ({ ...prev, [targetId]: true }));
      const created = await interactionService.addComment({
        targetType,
        targetId,
        content,
      });
      const resolvedAccountId =
        (created as CommentRawLike).accountId ?? (currentUserId as number);

      void ensureProfilesForAccountIds([resolvedAccountId]);

      const createdWithUser: CommentRawLike = {
        ...(created as CommentRawLike),
        accountId: resolvedAccountId,
      };
      setCommentInputs((prev) => ({ ...prev, [targetId]: "" }));
      setCommentsMap((prev) => ({
        ...prev,
        [targetId]: [
          mapToCommentVM(createdWithUser, profileMap, rawUser),
          ...(prev[targetId] ?? []),
        ],
      }));
      setSummaries((prev) => {
        const cur = prev[targetId] ?? {
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
          isLiked: false,
        };
        return {
          ...prev,
          [targetId]: { ...cur, commentsCount: cur.commentsCount + 1 },
        };
      });
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể gửi bình luận."
      );
    } finally {
      setSubmittingCommentMap((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  const startEditComment = (comment: InteractionCommentVM) => {
    setEditingCommentId(comment.id);
    setEditingCommentDraft(comment.content);
  };

  const cancelEditComment = () => {
    setEditingCommentId(null);
    setEditingCommentDraft("");
  };

  const updateComment = async (targetId: number, commentId: number) => {
    const content = editingCommentDraft.trim();
    if (!content) return;

    try {
      setErrorMessage(null);
      const updated = await interactionService.updateComment(commentId, { content });
      setCommentsMap((prev) => ({
        ...prev,
        [targetId]: (prev[targetId] ?? []).map((c) =>
          c.id === commentId
            ? {
                ...mapToCommentVM(updated as CommentRawLike, profileMap, rawUser),
                authorName:
                  (updated as CommentRawLike).authorName?.trim() || c.authorName,
                authorAvatarUrl:
                  (updated as CommentRawLike).authorAvatarUrl?.trim() ||
                  c.authorAvatarUrl,
              }
            : c
        ),
      }));
      cancelEditComment();
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể sửa bình luận."
      );
    }
  };

  const deleteComment = async (targetId: number, commentId: number) => {
    try {
      setErrorMessage(null);
      await interactionService.deleteComment(commentId);
      setCommentsMap((prev) => ({
        ...prev,
        [targetId]: (prev[targetId] ?? []).filter((c) => c.id !== commentId),
      }));
      setSummaries((prev) => {
        const cur = prev[targetId];
        if (!cur) return prev;
        return {
          ...prev,
          [targetId]: {
            ...cur,
            commentsCount: Math.max(0, cur.commentsCount - 1),
          },
        };
      });
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể xóa bình luận."
      );
    }
  };

  const shareTarget = async (targetId: number, shareUrl?: string) => {
    if (!isAuthenticated) {
      setErrorMessage("Vui lòng đăng nhập để chia sẻ.");
      return;
    }
    if (sharingMap[targetId]) return;

    try {
      setErrorMessage(null);
      setSharingMap((prev) => ({ ...prev, [targetId]: true }));
      const updated = await interactionService.share({ targetType, targetId });
      setSummaries((prev) => ({
        ...prev,
        [targetId]: normalizeSummary(
          updated,
          prev[targetId]?.likesCount ?? 0,
          prev[targetId]?.commentsCount ?? 0,
          prev[targetId]?.sharesCount ?? 0
        ),
      }));
      if (typeof navigator !== "undefined" && navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl).catch(() => {});
      }
      setFeedbackMessage("Đã chia sẻ và sao chép liên kết.");
    } catch (err) {
      setErrorMessage(
        err instanceof ApiError ? err.message : "Không thể chia sẻ."
      );
    } finally {
      setSharingMap((prev) => ({ ...prev, [targetId]: false }));
    }
  };

  return {
    targetType,
    currentUserId,
    isAuthenticated,
    summaries,
    commentsMap,
    openCommentsMap,
    loadingCommentsMap,
    commentInputs,
    setCommentInput,
    submittingCommentMap,
    likingMap,
    sharingMap,
    editingCommentId,
    editingCommentDraft,
    setEditingCommentDraft,
    errorMessage,
    feedbackMessage,
    loadSummaries,
    toggleLike,
    toggleComments,
    addComment,
    startEditComment,
    cancelEditComment,
    updateComment,
    deleteComment,
    shareTarget,
  };
}
