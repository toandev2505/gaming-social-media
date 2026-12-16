"use client";

import React from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import {
  InteractionPanel,
  ReportTargetPayload,
} from "@/modules/interactions/views/InteractionPanel";
import { useTargetInteractionsViewModel } from "@/modules/interactions/viewmodels/useTargetInteractionsViewModel";
import { PostCardVM } from "../models/post.types";

export interface PostCardImageClickPayload {
  images: string[];
  index: number;
  caption?: string;
}

export interface PostCardProps {
  post: PostCardVM;
  interactions: ReturnType<typeof useTargetInteractionsViewModel>;
  shareUrl: string;
  isOwner?: boolean;
  maxImages?: number;
  onImageClick?: (payload: PostCardImageClickPayload) => void;
  onEdit?: (post: PostCardVM) => void;
  onDelete?: (postId: number) => void;
  onReport?: (payload: ReportTargetPayload) => void;
  fallbackImageSrc?: string;
}

function buildProfilePath(
  handle?: string | null,
  accountId?: number | string | null
): string {
  const cleanHandle = handle?.replace(/^@/, "").trim();
  if (cleanHandle && !/^\d+$/.test(cleanHandle)) {
    return `/profile/@${encodeURIComponent(cleanHandle)}`;
  }
  if (accountId != null && String(accountId).trim() !== "") {
    return `/profile/${accountId}`;
  }
  return "/profile";
}

function resolveAvatarSrc(
  avatarUrl?: string | null,
  seed?: string | null
): string {
  const trimmed = avatarUrl?.trim();
  if (trimmed) return trimmed;
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-profile");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

function handleImgError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallback?: string
) {
  if (!fallback) return;
  const el = e.currentTarget;
  if (el.dataset.fallbackApplied) return;
  el.dataset.fallbackApplied = "true";
  el.src = fallback;
}

export function PostCard({
  post,
  interactions,
  shareUrl,
  isOwner = false,
  maxImages,
  onImageClick,
  onEdit,
  onDelete,
  onReport,
  fallbackImageSrc,
}: PostCardProps) {
  const authorName =
    post.authorName?.trim() ||
    post.authorHandle?.trim() ||
    `Hồ sơ #${post.accountId}`;

  const authorAvatar = resolveAvatarSrc(
    post.authorAvatarUrl,
    post.authorHandle || authorName
  );

  const profileHref = buildProfilePath(post.authorHandle, post.accountId);

  const displayedImages =
    typeof maxImages === "number"
      ? post.imageUrls.slice(0, Math.max(0, maxImages))
      : post.imageUrls;

  const hasImages = displayedImages.length > 0;

  return (
    <article className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href={profileHref}
            title={`Xem trang cá nhân của ${authorName}`}
            className="shrink-0"
          >
            <img
              src={authorAvatar}
              alt={authorName}
              onError={(e) =>
                handleImgError(e, resolveAvatarSrc(null, authorName))
              }
              className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 object-cover hover:border-[#b8f53b] transition"
            />
          </Link>
          <div>
            <Link
              href={profileHref}
              className="text-xs font-semibold text-white hover:text-[#b8f53b] transition"
            >
              {authorName}
            </Link>
            <div className="text-[11px] text-zinc-500">
              trong {post.communityLabel} · {post.createdAtText}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
            {post.badgeLabel === "IMAGE" ? "HÌNH ẢNH" : "BÀI VIẾT"}
          </span>

          {isOwner && onEdit && (
            <button
              type="button"
              onClick={() => onEdit(post)}
              title="Chỉnh sửa bài viết"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}

          {isOwner && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(post.id)}
              title="Xóa bài viết"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-900 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Content + Image Gallery (dạng cột ngang) */}
      <div
        className={`grid gap-4 ${
          hasImages ? "grid-cols-1 md:grid-cols-12 items-start" : "grid-cols-1"
        }`}
      >
        <div className={hasImages ? "md:col-span-6 space-y-2" : "space-y-2"}>
          <p className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
            {post.content}
          </p>
        </div>

        {hasImages && (
          <div
            className={`md:col-span-6 grid gap-2 ${
              displayedImages.length > 1 ? "grid-cols-2" : "grid-cols-1"
            }`}
          >
            {displayedImages.map((url, idx) => (
              <button
                key={`${post.id}-img-${idx}`}
                type="button"
                onClick={() =>
                  onImageClick?.({
                    images: post.imageUrls,
                    index: idx,
                    caption: `${authorName} · ${post.createdAtText}`,
                  })
                }
                title="Nhấn để phóng to ảnh"
                className="group relative block w-full overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900 cursor-zoom-in focus:outline-none focus:border-[#b8f53b]"
              >
                <img
                  src={url}
                  alt={`Ảnh đính kèm ${idx + 1}`}
                  onError={(e) => handleImgError(e, fallbackImageSrc)}
                  className="w-full max-h-64 object-cover transition duration-200 group-hover:scale-[1.02]"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <InteractionPanel
        targetId={post.id}
        vm={interactions}
        initialLikes={post.likesCount}
        initialComments={post.commentsCount}
        initialShares={0}
        shareUrl={shareUrl}
        targetType="POST"
        targetTitle={post.content.slice(0, 60) || authorName}
        onReport={onReport}
      />
    </article>
  );
}