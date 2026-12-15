"use client";

import { useState, FormEvent } from "react";
import { videoService } from "../models/video.service";
import { VideoResponse } from "../models/video.types";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { ApiError } from "@/core/api/http-client";

function parsePositiveInt(value: unknown): number | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : undefined;
}

function extractCreatorIdFromSession(): number | undefined {
  if (typeof window === "undefined") return undefined;
  const session = getStoredSession() as ReturnType<typeof getStoredSession> & {
    user?: Record<string, unknown> | null;
    accountId?: unknown;
    id?: unknown;
  };

  const direct =
    parsePositiveInt(session?.accountId) ?? parsePositiveInt(session?.id);
  if (direct) return direct;

  const userObj =
    session?.user && typeof session.user === "object"
      ? (session.user as Record<string, unknown>)
      : null;
  if (userObj) {
    const nested =
      parsePositiveInt(userObj.accountId) ??
      parsePositiveInt(userObj.id) ??
      parsePositiveInt(userObj.userId);
    if (nested) return nested;
  }

  for (const key of ["leemed_user", "user"]) {
    const raw = window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const found =
        parsePositiveInt(parsed.accountId) ??
        parsePositiveInt(parsed.id) ??
        parsePositiveInt(parsed.userId);
      if (found) return found;
    } catch {
      // Bỏ qua nếu JSON lỗi
    }
  }

  return undefined;
}

export function useUploadVideoViewModel(onSuccess?: (created: VideoResponse) => void) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [gameCategoryId, setGameCategoryId] = useState<string>("");
  const [durationSeconds, setDurationSeconds] = useState<string>("300");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setVideoUrl("");
    setThumbnailUrl("");
    setGameCategoryId("");
    setDurationSeconds("300");
    setErrorMessage(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage("Vui lòng nhập tiêu đề video.");
      return;
    }
    if (!videoUrl.trim()) {
      setErrorMessage("Vui lòng nhập đường dẫn video (videoUrl).");
      return;
    }

    const parsedCategoryId =
      gameCategoryId.trim() !== "" && !Number.isNaN(Number(gameCategoryId))
        ? Number(gameCategoryId)
        : null;

    const trimmedDuration = durationSeconds.trim();
    let parsedDuration: number | null = null;
    if (trimmedDuration !== "") {
      const numDuration = Number(trimmedDuration);
      if (Number.isNaN(numDuration) || numDuration < 0) {
        setErrorMessage("Thời lượng video (giây) phải là số lớn hơn hoặc bằng 0.");
        return;
      }
      parsedDuration = Math.floor(numDuration);
    }

    const creatorId = extractCreatorIdFromSession();

    try {
      setSubmitting(true);
      const created = await videoService.uploadVideo({
        ...(creatorId ? { creatorId } : {}),
        title: title.trim(),
        description: description.trim() || undefined,
        videoUrl: videoUrl.trim(),
        thumbnailUrl: thumbnailUrl.trim() || undefined,
        gameCategoryId: parsedCategoryId,
        durationSeconds: parsedDuration,
      });
      resetForm();
      onSuccess?.(created);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể đăng video. Vui lòng thử lại.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    title,
    setTitle,
    description,
    setDescription,
    videoUrl,
    setVideoUrl,
    thumbnailUrl,
    setThumbnailUrl,
    gameCategoryId,
    setGameCategoryId,
    durationSeconds,
    setDurationSeconds,
    submitting,
    errorMessage,
    handleSubmit,
    resetForm,
  };
}
