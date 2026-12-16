"use client";

import React from "react";
import Link from "next/link";
import {
  Play,
  MoreHorizontal,
  Share2,
  Flag,
  Check,
  Copy,
  X,
} from "lucide-react";

export interface VideoCardItem {
  id: string | number;
  numericId?: number | null;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  durationText: string;
  creatorName: string;
  gameCategoryName?: string | null;
  viewsText: string;
  createdAtText: string;
}

export interface VideoCardShareState {
  isOpen: boolean;
  shareUrl: string;
  copied: boolean;
  onToggle: () => void;
  onCopy: () => void;
  onClose: () => void;
}

export interface VideoCardProps {
  video: VideoCardItem;
  categoryLabel?: string;
  variant?: "grid" | "featured";
  badgeText?: string;
  menuOpen?: boolean;
  onToggleMenu?: () => void;
  onReport?: () => void;
  share?: VideoCardShareState;
  fallbackThumbnailSrc?: string;
}

const DEFAULT_THUMBNAIL_FALLBACK = "/images/video-placeholder.jpg";

function resolveThumbnailSrc(
  url?: string | null,
  fallback = DEFAULT_THUMBNAIL_FALLBACK
): string {
  const trimmed = url?.trim();
  return trimmed || fallback;
}

function handleThumbnailError(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallback = DEFAULT_THUMBNAIL_FALLBACK
) {
  const el = e.currentTarget;
  if (el.dataset.fallbackApplied) return;
  el.dataset.fallbackApplied = "true";
  el.src = fallback;
}

export function VideoCard({
  video,
  categoryLabel,
  variant = "grid",
  badgeText,
  menuOpen = false,
  onToggleMenu,
  onReport,
  share,
  fallbackThumbnailSrc = DEFAULT_THUMBNAIL_FALLBACK,
}: VideoCardProps) {
  const resolvedCategory =
    categoryLabel?.trim() ||
    video.gameCategoryName?.trim() ||
    "Cộng đồng Game";

  const renderMenuAndShareBox = (menuTopClass: string) => (
    <>
      {menuOpen && (onReport || share) && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute right-0 ${menuTopClass} z-20 w-36 rounded-xl border border-zinc-800 bg-zinc-950 py-1 shadow-xl text-xs`}
        >
          {share && (
            <button
              type="button"
              onClick={share.onToggle}
              className="w-full px-3 py-1.5 text-left text-zinc-200 hover:bg-zinc-900 inline-flex items-center gap-2 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-zinc-400" />
              <span>Chia sẻ</span>
            </button>
          )}
          {onReport && (
            <button
              type="button"
              onClick={onReport}
              className="w-full px-3 py-1.5 text-left text-red-400 hover:bg-zinc-900 inline-flex items-center gap-2 cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Báo cáo</span>
            </button>
          )}
        </div>
      )}
    </>
  );

  const renderSharePanel = () => {
    if (!share?.isOpen) return null;

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="pt-2.5 border-t border-zinc-900/80 flex items-center gap-2"
      >
        <input
          type="text"
          readOnly
          value={share.shareUrl}
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 h-8 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-zinc-200 outline-none focus:border-[#b8f53b]"
        />
        <button
          type="button"
          onClick={share.onCopy}
          className="h-8 px-3 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1 shrink-0 transition cursor-pointer"
        >
          {share.copied ? (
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
        <button
          type="button"
          onClick={share.onClose}
          aria-label="Đóng khung chia sẻ"
          className="h-8 w-8 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white inline-flex items-center justify-center shrink-0 transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  };

  if (variant === "featured") {
    return (
      <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        <Link
          href={`/videos/${video.id}`}
          className="group relative md:col-span-6 aspect-video md:aspect-auto min-h-[210px] bg-zinc-900 overflow-hidden block"
        >
          <img
            src={resolveThumbnailSrc(video.thumbnailUrl, fallbackThumbnailSrc)}
            alt={video.title}
            onError={(e) => handleThumbnailError(e, fallbackThumbnailSrc)}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-[10px] font-medium text-white">
            {video.durationText}
          </span>
          <span className="w-10 h-10 rounded-full bg-zinc-950/75 border border-zinc-700/80 flex items-center justify-center text-white absolute inset-0 m-auto">
            <Play className="w-4 h-4 fill-white" />
          </span>
        </Link>

        <div className="md:col-span-6 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-block px-2 py-0.5 rounded bg-[#b8f53b]/15 text-[#b8f53b] text-[10px] font-semibold uppercase tracking-wider">
                {badgeText || `#1 THỊNH HÀNH · ${resolvedCategory}`}
              </span>
              <div className="relative flex items-center gap-2">
                <span className="text-[11px] text-zinc-500">
                  {video.createdAtText}
                </span>
                {onToggleMenu && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleMenu();
                    }}
                    aria-label="Tùy chọn video"
                    className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition cursor-pointer"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                )}
                {renderMenuAndShareBox("top-7")}
              </div>
            </div>

            <Link
              href={`/videos/${video.id}`}
              className="block text-lg font-bold text-white hover:text-[#b8f53b] leading-snug transition"
            >
              {video.title}
            </Link>

            {video.description && (
              <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                {video.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400 pt-0.5">
              <span className="font-medium text-zinc-200">
                {video.creatorName}
              </span>
              <span>·</span>
              <span>{video.viewsText}</span>
              <span>·</span>
              <span>{video.durationText}</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/videos/${video.id}`}
                className="h-8 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition"
              >
                <Play className="w-3.5 h-3.5 fill-zinc-950" />
                <span>Xem video</span>
              </Link>
              <Link
                href={`/videos/${video.id}`}
                className="text-[11px] text-zinc-400 hover:text-white transition"
              >
                Mở trang xem chi tiết →
              </Link>
            </div>

            {renderSharePanel()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <article className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-3.5 flex flex-col justify-between gap-3">
      <div className="space-y-2.5">
        <Link
          href={`/videos/${video.id}`}
          className="group relative block aspect-video w-full rounded-xl overflow-hidden bg-zinc-900"
        >
          <img
            src={resolveThumbnailSrc(video.thumbnailUrl, fallbackThumbnailSrc)}
            alt={video.title}
            onError={(e) => handleThumbnailError(e, fallbackThumbnailSrc)}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
          {badgeText && (
            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold tracking-wider uppercase text-[#b8f53b]">
              {badgeText}
            </span>
          )}
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-medium text-white">
            {video.durationText}
          </span>
          <span className="w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-white absolute inset-0 m-auto">
            <Play className="w-3.5 h-3.5 fill-white" />
          </span>
        </Link>

        <div className="space-y-1">
          <Link
            href={`/videos/${video.id}`}
            className="block text-xs font-bold text-white hover:text-[#b8f53b] line-clamp-1 transition"
          >
            {video.title}
          </Link>
          <div className="relative flex items-center justify-between gap-1 text-[10px] text-zinc-400">
            <span className="truncate">
              {video.creatorName} · {resolvedCategory}
            </span>
            {onToggleMenu && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMenu();
                }}
                aria-label="Tùy chọn video"
                className="p-0.5 rounded text-zinc-500 hover:text-white hover:bg-zinc-900 shrink-0 transition cursor-pointer"
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
              </button>
            )}
            {renderMenuAndShareBox("top-5")}
          </div>
          <p className="text-[10px] text-zinc-500">
            {video.viewsText} · {video.createdAtText}
          </p>
        </div>
      </div>

      {renderSharePanel()}
    </article>
  );
}