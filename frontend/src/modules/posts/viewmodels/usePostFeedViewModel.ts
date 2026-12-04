"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { AuthSessionUser } from "@/modules/auth/models/auth.types";
import { useTargetInteractionsViewModel } from "@/modules/interactions/viewmodels/useTargetInteractionsViewModel";
import { postService } from "../models/post.service";
import { PostCardVM, PostResponse } from "../models/post.types";

export type PostFeedTab = "for-you" | "following" | "communities" | "latest";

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

function mapToPostCardVM(item: PostResponse): PostCardVM {
  const imageUrls = sanitizeImageUrls(item.mediaUrls);
  const authorName =
    item.authorName?.trim() ||
    item.authorUsername?.trim() ||
    `Tài khoản #${item.accountId}`;

  return {
    id: item.id,
    accountId: item.accountId,
    authorName,
    authorHandle: item.authorUsername || `user${item.accountId}`,
    authorAvatarUrl:
      item.authorAvatarUrl ||
      `https://api.dicebear.com/9.x/avataaars/svg?seed=${authorName}`,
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

  const session = getStoredSession();
  const rawUser = session.user as
    | (AuthSessionUser & { accountId?: number; id?: number })
    | null;
  const currentUserId = rawUser?.accountId ?? rawUser?.id ?? null;
  const isAuthenticated = Boolean(session.token);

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
      .map(mapToPostCardVM);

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
  }, [rawPosts, activeTab, searchKeyword]);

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