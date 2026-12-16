"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Flag,
  Heart,
  MessageCircle,
  Pencil,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import { ReportTargetType } from "@/modules/reports/models/report.types";
import { useTargetInteractionsViewModel } from "../viewmodels/useTargetInteractionsViewModel";

export interface ReportTargetPayload {
  targetId: number;
  targetType: ReportTargetType;
  title?: string;
}

interface InteractionPanelProps {
  targetId: number;
  vm: ReturnType<typeof useTargetInteractionsViewModel>;
  initialLikes?: number;
  initialComments?: number;
  initialShares?: number;
  shareUrl?: string;
  targetType?: ReportTargetType;
  targetTitle?: string;
  onReport?: (payload: ReportTargetPayload) => void;
}

function buildDicebearAvatar(seed?: string | null): string {
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-commenter");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

function resolveCommentAuthorName(comment: unknown): string {
  if (!comment || typeof comment !== "object") return "Người dùng";
  const item = comment as Record<string, unknown>;

  for (const key of [
    "authorName",
    "displayName",
    "fullName",
    "userName",
    "username",
    "authorHandle",
    "handle",
    "name",
  ]) {
    const val = item[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }

  if (item.accountId != null && String(item.accountId).trim() !== "") {
    return `Người dùng #${item.accountId}`;
  }

  return "Người dùng";
}

function resolveCommentAvatarSrc(
  comment: unknown,
  fallbackName: string
): string {
  if (comment && typeof comment === "object") {
    const item = comment as Record<string, unknown>;
    for (const key of [
      "authorAvatarUrl",
      "avatarUrl",
      "userAvatarUrl",
      "avatar",
      "profilePicture",
    ]) {
      const val = item[key];
      if (typeof val === "string" && val.trim().length > 0) {
        return val.trim();
      }
    }

    const handleOrId =
      typeof item.authorHandle === "string" && item.authorHandle.trim()
        ? item.authorHandle.trim()
        : item.accountId != null
          ? String(item.accountId)
          : fallbackName;

    return buildDicebearAvatar(handleOrId);
  }

  return buildDicebearAvatar(fallbackName);
}

function handleCommentAvatarError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallbackSrc: string
) {
  const el = e.currentTarget;
  if (el.dataset.fallbackApplied) return;
  el.dataset.fallbackApplied = "true";
  el.src = fallbackSrc;
}

export function InteractionPanel({
  targetId,
  vm,
  initialLikes = 0,
  initialComments = 0,
  initialShares = 0,
  shareUrl,
  targetType,
  targetTitle,
  onReport,
}: InteractionPanelProps) {
  const [shareBoxOpen, setShareBoxOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const summary = vm.summaries[targetId] ?? {
    likesCount: initialLikes,
    commentsCount: initialComments,
    sharesCount: initialShares,
    isLiked: false,
  };
  const commentsOpen = Boolean(vm.openCommentsMap[targetId]);
  const comments = vm.commentsMap[targetId] ?? [];
  const loadingComments = Boolean(vm.loadingCommentsMap[targetId]);

  const resolvedShareUrl =
    shareUrl ?? (typeof window !== "undefined" ? window.location.href : "");

  const handleToggleShareBox = () => {
    setShareBoxOpen((prev) => !prev);
    setCopied(false);
  };

  const handleCopyLink = async () => {
    if (!resolvedShareUrl) return;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(resolvedShareUrl);
      } else if (typeof document !== "undefined") {
        const input = document.createElement("input");
        input.value = resolvedShareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }

      if (typeof vm.shareTarget === "function") {
        void vm.shareTarget(targetId, resolvedShareUrl);
      }

      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="pt-3 border-t border-zinc-900 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-[11px] text-zinc-400">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <button
            type="button"
            disabled={Boolean(vm.likingMap[targetId])}
            onClick={() => vm.toggleLike(targetId)}
            className={`inline-flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
              summary.isLiked
                ? "text-[#b8f53b] font-semibold"
                : "hover:text-white"
            }`}
          >
            <Heart
              className={`w-3.5 h-3.5 shrink-0 ${
                summary.isLiked ? "fill-[#b8f53b] text-[#b8f53b]" : ""
              }`}
            />
            <span>Thích</span>
            <span>·</span>
            <span>{summary.likesCount}</span>
          </button>

          <button
            type="button"
            onClick={() => vm.toggleComments(targetId)}
            className={`inline-flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
              commentsOpen ? "text-white font-medium" : "hover:text-white"
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Bình luận</span>
            <span>·</span>
            <span>{summary.commentsCount}</span>
          </button>

          <button
            type="button"
            disabled={Boolean(vm.sharingMap[targetId])}
            onClick={handleToggleShareBox}
            className={`inline-flex items-center gap-1 whitespace-nowrap transition cursor-pointer ${
              shareBoxOpen ? "text-white font-medium" : "hover:text-white"
            }`}
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>Chia sẻ</span>
            <span>·</span>
            <span>{summary.sharesCount}</span>
          </button>
        </div>

        {targetType && onReport && (
          <button
            type="button"
            onClick={() =>
              onReport({
                targetId,
                targetType,
                title: targetTitle,
              })
            }
            className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] text-zinc-400 hover:text-red-400 transition cursor-pointer"
          >
            <Flag className="w-3 h-3 shrink-0" />
            <span>Báo cáo</span>
          </button>
        )}
      </div>

      {shareBoxOpen && (
        <div className="pt-2.5 border-t border-zinc-900/80 flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={resolvedShareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="flex-1 h-8 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-zinc-200 outline-none focus:border-[#b8f53b]"
          />
          <button
            type="button"
            onClick={() => void handleCopyLink()}
            className="h-8 px-3 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1 shrink-0 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Đã copy</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy link</span>
              </>
            )}
          </button>
        </div>
      )}

      {commentsOpen && (
        <div className="pt-3 border-t border-zinc-900/80 space-y-3">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={vm.commentInputs[targetId] ?? ""}
              onChange={(e) => vm.setCommentInput(targetId, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  vm.addComment(targetId);
                }
              }}
              placeholder="Viết bình luận của bạn..."
              className="flex-1 h-8 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#b8f53b]"
            />
            <button
              type="button"
              disabled={Boolean(vm.submittingCommentMap[targetId])}
              onClick={() => vm.addComment(targetId)}
              className="h-8 px-3 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-3 h-3" />
              <span>Gửi</span>
            </button>
          </div>

          {loadingComments ? (
            <p className="text-[11px] text-zinc-500">Đang tải bình luận...</p>
          ) : comments.length === 0 ? (
            <p className="text-[11px] text-zinc-500">
              Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
            </p>
          ) : (
            <div className="space-y-2.5">
              {comments.map((comment) => {
                const isCommentOwner =
                  vm.currentUserId != null &&
                  comment.accountId === vm.currentUserId;
                const isEditingThis = vm.editingCommentId === comment.id;
                const authorName = resolveCommentAuthorName(comment);
                const fallbackAvatar = buildDicebearAvatar(
                  (comment as { authorHandle?: string | null }).authorHandle ||
                    (comment.accountId != null
                      ? String(comment.accountId)
                      : authorName)
                );
                const avatarSrc = resolveCommentAvatarSrc(comment, authorName);

                return (
                  <div
                    key={comment.id}
                    className="flex items-start gap-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/70 p-2.5"
                  >
                    <img
                      src={avatarSrc}
                      alt={authorName}
                      onError={(e) =>
                        handleCommentAvatarError(e, fallbackAvatar)
                      }
                      className="w-7 h-7 rounded-full bg-zinc-900 border border-zinc-800 object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold text-white">
                            {authorName}
                          </span>
                          <span className="text-[10px] text-zinc-500">
                            {comment.createdAtText}
                          </span>
                        </div>

                        {!isEditingThis && (
                          <div className="flex items-center gap-1">
                            {!isCommentOwner && onReport && (
                              <button
                                type="button"
                                onClick={() =>
                                  onReport({
                                    targetId: comment.id,
                                    targetType: "COMMENT",
                                    title:
                                      comment.content.slice(0, 60) ||
                                      authorName,
                                  })
                                }
                                title="Báo cáo bình luận"
                                className="p-1 text-zinc-500 hover:text-red-400 transition cursor-pointer"
                              >
                                <Flag className="w-3 h-3" />
                              </button>
                            )}
                            {isCommentOwner && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => vm.startEditComment(comment)}
                                  title="Sửa bình luận"
                                  className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    vm.deleteComment(targetId, comment.id)
                                  }
                                  title="Xóa bình luận"
                                  className="p-1 text-zinc-400 hover:text-red-400 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {isEditingThis ? (
                        <div className="flex items-center gap-2 pt-1">
                          <input
                            type="text"
                            value={vm.editingCommentDraft}
                            onChange={(e) =>
                              vm.setEditingCommentDraft(e.target.value)
                            }
                            className="flex-1 h-7 rounded border border-zinc-700 bg-zinc-950 px-2.5 text-xs text-white outline-none focus:border-[#b8f53b]"
                          />
                          <button
                            type="button"
                            onClick={() => vm.updateComment(targetId, comment.id)}
                            className="h-7 px-2.5 rounded bg-[#b8f53b] text-zinc-950 font-semibold text-[11px] cursor-pointer"
                          >
                            Lưu
                          </button>
                          <button
                            type="button"
                            onClick={vm.cancelEditComment}
                            className="h-7 px-2 rounded bg-zinc-800 text-zinc-300 text-[11px] cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-300 whitespace-pre-line break-words">
                          {comment.content}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
