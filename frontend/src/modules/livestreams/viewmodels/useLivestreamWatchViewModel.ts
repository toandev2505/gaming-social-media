"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { livestreamService } from "../models/livestream.service";
import {
  LivestreamRoomResponse,
  LivestreamStatus,
} from "../models/livestream.types";

export function useLivestreamWatchViewModel(roomId?: string) {
  const [currentRoom, setCurrentRoom] = useState<LivestreamRoomResponse | null>(null);
  const [rooms, setRooms] = useState<LivestreamRoomResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<LivestreamStatus | "ALL">("LIVE");
  const [isFollowing, setIsFollowing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const listRes = await livestreamService.getRooms({
        status: statusFilter === "ALL" ? null : statusFilter,
        page: 0,
        size: 12,
      });
      const list = listRes.content ?? [];
      setRooms(list);

      if (roomId) {
        const detail = await livestreamService.getById(roomId);
        setCurrentRoom(detail);
      } else {
        setCurrentRoom(list[0] ?? null);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải dữ liệu livestream.");
      }
    } finally {
      setLoading(false);
    }
  }, [roomId, statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleFollow = () => {
    setIsFollowing((prev) => !prev);
  };

  const copyShareLink = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      setCopiedShare(false);
    }
  };

  return {
    currentRoom,
    rooms,
    statusFilter,
    setStatusFilter,
    isFollowing,
    toggleFollow,
    copiedShare,
    copyShareLink,
    loading,
    errorMessage,
    refresh: loadData,
  };
}