"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { videoService } from "../models/video.service";
import { VideoResponse } from "../models/video.types";
import { useTargetInteractionsViewModel } from "@/modules/interactions/viewmodels/useTargetInteractionsViewModel";
import { ApiError } from "@/core/api/http-client";

export interface VideoDetailItemVM extends VideoResponse {
  numericId: number | null;
  durationSeconds: number | null;
  durationText: string;
  viewCount: number;
  viewsText: string;
  createdAtText: string;
}

function parsePositiveId(id: number | string | null | undefined): number | null {
  if (id === null || id === undefined || id === "") return null;
  const num = Number(id);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : null;
}

function formatDuration(seconds?: number | null, label?: string): string {
  const trimmed = label?.trim();
  if (trimmed) return trimmed;
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) {
    return "05:00";
  }
  const totalSec = Math.floor(seconds);
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad2 = (n: number) => String(n).padStart(2, "0");

  if (hours > 0) {
    return `${hours}:${pad2(mins)}:${pad2(secs)}`;
  }
  return `${pad2(mins)}:${pad2(secs)}`;
}

function formatViews(viewCount?: number | null, legacyViews?: number | null): string {
  const count =
    typeof viewCount === "number" && Number.isFinite(viewCount)
      ? Math.max(0, Math.floor(viewCount))
      : typeof legacyViews === "number" && Number.isFinite(legacyViews)
        ? Math.max(0, Math.floor(legacyViews))
        : 0;

  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M lượt xem`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K lượt xem`;
  }
  return `${count} lượt xem`;
}

function formatRelativeTime(iso?: string | null): string {
  if (!iso) return "Vừa xong";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Vừa xong";

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return "Vừa xong";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} ngày trước`;
}

function enrichVideoItem(item: VideoResponse): VideoDetailItemVM {
  const durationSeconds =
    typeof item.durationSeconds === "number" && Number.isFinite(item.durationSeconds)
      ? Math.max(0, Math.floor(item.durationSeconds))
      : null;

  const viewCount =
    typeof item.viewCount === "number" && Number.isFinite(item.viewCount)
      ? Math.max(0, Math.floor(item.viewCount))
      : typeof item.views === "number" && Number.isFinite(item.views)
        ? Math.max(0, Math.floor(item.views))
        : 0;

  return {
    ...item,
    numericId: parsePositiveId(item.id),
    durationSeconds,
    durationText: formatDuration(durationSeconds, item.durationLabel),
    viewCount,
    viewsText: formatViews(item.viewCount, item.views),
    createdAtText: formatRelativeTime(item.createdAt ?? item.modifiedAt),
  };
}

export function useVideoDetailViewModel(videoId: string) {
  const [video, setVideo] = useState<VideoDetailItemVM | null>(null);
  const [recommendedVideos, setRecommendedVideos] = useState<VideoDetailItemVM[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const hasRecordedViewRef = useRef<boolean>(false);

  const interactions = useTargetInteractionsViewModel("VIDEO");
  const { loadSummaries } = interactions;

  const numericVideoId = useMemo(() => parsePositiveId(videoId), [videoId]);

  useEffect(() => {
    hasRecordedViewRef.current = false;
  }, [videoId]);

  const recordView = useCallback(async () => {
    const targetId = numericVideoId ?? parsePositiveId(video?.id);
    if (!targetId || hasRecordedViewRef.current) return;

    hasRecordedViewRef.current = true;

    try {
      const res: unknown = await videoService.recordView(targetId);

      if (typeof res === "number" && Number.isFinite(res) && res >= 0) {
        const nextCount = Math.floor(res);
        setVideo((prev) =>
          prev
            ? {
                ...prev,
                viewCount: nextCount,
                viewsText: formatViews(nextCount, nextCount),
              }
            : prev
        );
        return;
      }

      if (res && typeof res === "object" && "viewCount" in res) {
        const serverCount = Number((res as { viewCount?: unknown }).viewCount);
        if (Number.isFinite(serverCount) && serverCount >= 0) {
          const nextCount = Math.floor(serverCount);
          setVideo((prev) =>
            prev
              ? {
                  ...prev,
                  viewCount: nextCount,
                  viewsText: formatViews(nextCount, nextCount),
                }
              : prev
          );
          return;
        }
      }

      const latestVideo = await videoService.getVideoById(targetId);
      const enrichedLatest = enrichVideoItem(latestVideo);
      setVideo((prev) =>
        prev
          ? {
              ...prev,
              viewCount: enrichedLatest.viewCount,
              viewsText: enrichedLatest.viewsText,
            }
          : enrichedLatest
      );
    } catch {
      // Giữ nguyên số view hiện tại nếu request lỗi hoặc bị từ chối
    }
  }, [numericVideoId, video?.id]);

  const loadDetailAndRecommendations = useCallback(async () => {
    if (!videoId) return;
    try {
      setLoading(true);
      setErrorMessage(null);

      const currentVideo = await videoService.getVideoById(videoId);
      const enrichedCurrent = enrichVideoItem(currentVideo);
      setVideo(enrichedCurrent);

      const currentNumericId = enrichedCurrent.numericId;
      if (currentNumericId != null) {
        const raw = currentVideo as VideoResponse & {
          likesCount?: number;
          commentsCount?: number;
          sharesCount?: number;
        };
        void loadSummaries([
          {
            id: currentNumericId,
            initialLikes: raw.likesCount ?? 0,
            initialComments: raw.commentsCount ?? 0,
            initialShares: raw.sharesCount ?? 0,
          },
        ]);
      }

      const categoryId = parsePositiveId(currentVideo.gameCategoryId);

      const pageData = await videoService.getVideos({
        gameCategoryId: categoryId,
        page: 0,
        size: 12,
      });

      let candidates = (pageData.content ?? []).filter(
        (item) => String(item.id) !== String(currentVideo.id)
      );

      if (candidates.length === 0 && categoryId != null) {
        const fallbackPage = await videoService.getVideos({ page: 0, size: 12 });
        candidates = (fallbackPage.content ?? []).filter(
          (item) => String(item.id) !== String(currentVideo.id)
        );
      }

      setRecommendedVideos(candidates.slice(0, 8).map(enrichVideoItem));
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải chi tiết video.");
      }
    } finally {
      setLoading(false);
    }
  }, [videoId, loadSummaries]);

  useEffect(() => {
    loadDetailAndRecommendations();
  }, [loadDetailAndRecommendations]);

  const toggleFollow = () => {
    setIsFollowing((prev) => !prev);
  };

  return {
    video,
    numericVideoId,
    recommendedVideos,
    interactions,
    loading,
    errorMessage,
    retry: loadDetailAndRecommendations,
    recordView,
    isFollowing,
    toggleFollow,
  };
}
