"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { livestreamService } from "../models/livestream.service";
import { LivestreamHostDetailResponse } from "../models/livestream.types";

type SessionLike = {
  user?: Record<string, unknown> | null;
  id?: number | string;
  accountId?: number | string;
  userId?: number | string;
};

function resolveCreatorId(session: SessionLike | null | undefined): number | null {
  if (!session) return null;
  const u = session.user ?? null;
  const candidate =
    u?.id ??
    u?.accountId ??
    u?.userId ??
    u?.sub ??
    session.id ??
    session.accountId ??
    session.userId ??
    null;

  if (candidate === null || candidate === undefined || candidate === "") {
    return null;
  }

  const numericId = Number(candidate);
  return Number.isFinite(numericId) && numericId > 0 ? numericId : null;
}

export function useLivestreamStudioViewModel(initialRoomId?: string) {
  const [room, setRoom] = useState<LivestreamHostDetailResponse | null>(null);
  const [rooms, setRooms] = useState<LivestreamHostDetailResponse[]>([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [vodUrl, setVodUrl] = useState("");

  const [showStreamKey, setShowStreamKey] = useState(false);
  const [copiedField, setCopiedField] = useState<"key" | "rtmp" | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [switchingState, setSwitchingState] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const applyRoomToForm = useCallback((data: LivestreamHostDetailResponse) => {
    setRoom(data);
    setTitle(data.title || "");
    setDescription(data.description || "");
    setThumbnailUrl(data.thumbnailUrl || "");
    setVodUrl(data.vodUrl || "");
  }, []);

  const loadHostRoom = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const session = getStoredSession() as SessionLike;
      const currentCreatorId = resolveCreatorId(session);

      let ownRooms: LivestreamHostDetailResponse[] = [];

      if (currentCreatorId != null) {
        const listRes = await livestreamService.getRooms({
          creatorId: currentCreatorId,
          page: 0,
          size: 20,
        });
        ownRooms = (listRes.content ?? []) as LivestreamHostDetailResponse[];

        // Fallback nếu lọc theo creatorId trả về rỗng nhưng backend có danh sách phòng theo token hiện tại
        if (ownRooms.length === 0) {
          const allRes = await livestreamService.getRooms({
            page: 0,
            size: 20,
          });
          const allItems = (allRes.content ?? []) as (LivestreamHostDetailResponse & {
            creatorId?: number | string;
          })[];
          ownRooms = allItems.filter(
            (item) =>
              item.creatorId !== undefined &&
              String(item.creatorId) === String(currentCreatorId)
          );
        }
      } else {
        // Nếu không đọc được creatorId từ session, vẫn thử lấy danh sách phòng hiện có
        const fallbackRes = await livestreamService.getRooms({
          page: 0,
          size: 20,
        });
        ownRooms = (fallbackRes.content ?? []) as LivestreamHostDetailResponse[];
      }

      setRooms(ownRooms);

      let targetId: number | string | null = initialRoomId || null;

      if (!targetId && ownRooms.length > 0) {
        const activeLiveRoom = ownRooms.find((r) => r.status === "LIVE");
        targetId = activeLiveRoom ? activeLiveRoom.id : ownRooms[0].id;
      }

      if (targetId != null) {
        const detail = await livestreamService.getHostDetail(targetId);
        applyRoomToForm(detail);
      } else {
        setRoom(null);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải thông tin phòng livestream của chủ phòng.");
      }
    } finally {
      setLoading(false);
    }
  }, [initialRoomId, applyRoomToForm]);

  useEffect(() => {
    loadHostRoom();
  }, [loadHostRoom]);

  const selectRoomById = async (roomId: number | string) => {
    try {
      setLoading(true);
      setErrorMessage(null);
      setFeedbackMessage(null);
      const detail = await livestreamService.getHostDetail(roomId);
      applyRoomToForm(detail);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể chuyển sang phòng đã chọn.");
      }
    } finally {
      setLoading(false);
    }
  };

  const saveRoomSettings = async () => {
    setErrorMessage(null);
    setFeedbackMessage(null);

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Tiêu đề phòng livestream không được để trống.");
      return;
    }

    try {
      setSaving(true);
      if (room) {
        const updated = await livestreamService.update(room.id, {
          title: trimmedTitle,
          description: description.trim(),
          thumbnailUrl: thumbnailUrl.trim(),
          gameCategoryId: room.gameCategoryId ?? null,
        });
        applyRoomToForm(updated);
        setRooms((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        setFeedbackMessage("Đã lưu cấu hình phòng livestream.");
      } else {
        const created = await livestreamService.create({
          title: trimmedTitle,
          description: description.trim(),
          thumbnailUrl: thumbnailUrl.trim(),
        });
        applyRoomToForm(created);
        setRooms((prev) => [created, ...prev]);
        setFeedbackMessage("Đã tạo phòng livestream mới.");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể lưu thông tin phòng livestream.");
      }
    } finally {
      setSaving(false);
    }
  };

  const prepareNewRoomForm = () => {
    setRoom(null);
    setTitle("");
    setDescription("");
    setThumbnailUrl("");
    setVodUrl("");
    setErrorMessage(null);
    setFeedbackMessage("Đang tạo phòng livestream mới — nhập tiêu đề rồi bấm Lưu phòng.");
  };

  const handleStartLive = async () => {
    if (!room) {
      setErrorMessage("Vui lòng tạo và lưu phòng trước khi bắt đầu phát sóng.");
      return;
    }
    try {
      setSwitchingState(true);
      setErrorMessage(null);
      setFeedbackMessage(null);
      const updated = await livestreamService.startLive(room.id);
      applyRoomToForm(updated);
      setRooms((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setFeedbackMessage("Phòng đã chuyển sang trạng thái LIVE.");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể bắt đầu phát sóng.");
      }
    } finally {
      setSwitchingState(false);
    }
  };

  const handleEndLiveById = async (targetRoomId: number | string) => {
    try {
      setSwitchingState(true);
      setErrorMessage(null);
      setFeedbackMessage(null);

      const isCurrentRoom = room && String(room.id) === String(targetRoomId);
      const updated = await livestreamService.endLive(
        targetRoomId,
        isCurrentRoom ? vodUrl : undefined
      );

      setRooms((prev) =>
        prev.map((item) => (String(item.id) === String(updated.id) ? updated : item))
      );

      if (isCurrentRoom) {
        applyRoomToForm(updated);
      }

      setFeedbackMessage(`Đã kết thúc phiên phát sóng của phòng #${updated.id}.`);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể kết thúc phát sóng.");
      }
    } finally {
      setSwitchingState(false);
    }
  };

  const handleEndLive = async () => {
    if (!room) return;
    await handleEndLiveById(room.id);
  };

  const copyToClipboard = async (value: string, field: "key" | "rtmp") => {
    if (!value || typeof navigator === "undefined") return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      setErrorMessage("Không thể sao chép vào clipboard.");
    }
  };

  return {
    room,
    rooms,
    selectRoomById,
    prepareNewRoomForm,
    title,
    setTitle,
    description,
    setDescription,
    thumbnailUrl,
    setThumbnailUrl,
    vodUrl,
    setVodUrl,
    showStreamKey,
    setShowStreamKey,
    copiedField,
    copyToClipboard,
    loading,
    saving,
    switchingState,
    errorMessage,
    feedbackMessage,
    saveRoomSettings,
    handleStartLive,
    handleEndLive,
    handleEndLiveById,
    refresh: loadHostRoom,
  };
}