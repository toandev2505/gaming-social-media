"use client";

import { useCallback, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { AuthSessionUser } from "@/modules/auth/models/auth.types";
import { interactionService } from "../models/interaction.service";
import {
  InteractionCommentVM,
  InteractionResponse,
  InteractionSummaryResponse,
  InteractionSummaryVM,
  InteractionTargetType,
} from "../models/interaction.types";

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

function mapToCommentVM(item: InteractionResponse): InteractionCommentVM {
  const authorName =
    item.authorName?.trim() ||
    item.authorUsername?.trim() ||
    `Tài khoản #${item.accountId}`;

  return {
    id: item.id,
    accountId: item.accountId,
    authorName,
    authorAvatarUrl:
      item.authorAvatarUrl ||
      `https://api.dicebear.com/9.x/avataaars/svg?seed=${authorName}`,
    content: item.content ?? "",
    createdAtText: formatRelativeTime(item.createdAt),
  };
}

export function useTargetInteractionsViewModel(targetType: InteractionTargetType) {
  const [summaries, setSummaries] = useState<Record<number, InteractionSummaryVM>>({});
  const [commentsMap, setCommentsMap] = useState<Record<number, InteractionCommentVM[]>>({});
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
  const rawUser = session.user as
    | (AuthSessionUser & { accountId?: number; id?: number })
    | null;
  const currentUserId = rawUser?.accountId ?? rawUser?.id ?? null;
  const isAuthenticated = Boolean(session.token);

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
      const list = (res.content ?? [])
        .filter((c) => c.status !== "DELETED")
        .map(mapToCommentVM);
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
      setCommentInputs((prev) => ({ ...prev, [targetId]: "" }));
      setCommentsMap((prev) => ({
        ...prev,
        [targetId]: [mapToCommentVM(created), ...(prev[targetId] ?? [])],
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
          c.id === commentId ? mapToCommentVM(updated) : c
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