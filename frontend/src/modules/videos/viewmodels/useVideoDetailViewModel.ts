// frontend/src/modules/videos/viewmodels/useVideoDetailViewModel.ts
"use client";

import { useCallback, useEffect, useState } from "react";
import { videoService } from "../models/video.service";
import { VideoResponse } from "../models/video.types";
import { useTargetInteractionsViewModel } from "@/modules/interactions/viewmodels/useTargetInteractionsViewModel";
import { ApiError } from "@/core/api/http-client";

export function useVideoDetailViewModel(videoId: string) {
  const [video, setVideo] = useState<VideoResponse | null>(null);
  const [recommendedVideos, setRecommendedVideos] = useState<VideoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);

  const interactions = useTargetInteractionsViewModel("VIDEO");
  const { loadSummaries } = interactions;

  const numericVideoId = Number(videoId);
  const hasValidNumericId = Number.isFinite(numericVideoId) && numericVideoId > 0;

  const loadDetailAndRecommendations = useCallback(async () => {
    if (!videoId) return;
    try {
      setLoading(true);
      setErrorMessage(null);

      const currentVideo = await videoService.getVideoById(videoId);
      setVideo(currentVideo);

      const currentNumericId = Number(currentVideo.id);
      if (Number.isFinite(currentNumericId) && currentNumericId > 0) {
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

      const categoryId =
        currentVideo.gameCategoryId != null &&
        !Number.isNaN(Number(currentVideo.gameCategoryId))
          ? Number(currentVideo.gameCategoryId)
          : null;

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

      setRecommendedVideos(candidates.slice(0, 8));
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
    numericVideoId: hasValidNumericId ? numericVideoId : null,
    recommendedVideos,
    interactions,
    loading,
    errorMessage,
    retry: loadDetailAndRecommendations,
    isFollowing,
    toggleFollow,
  };
}