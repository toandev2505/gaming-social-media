"use client";

import { useCallback, useEffect, useState } from "react";
import { getJson } from "@/core/api/http-client";
import { livestreamService } from "@/modules/livestreams/models/livestream.service";
import { LivestreamRoomResponse } from "@/modules/livestreams/models/livestream.types";

export type CreatorContentTab =
  | "videos"
  | "livestreams"
  | "posts"
  | "affiliate"
  | "about";

export interface CreatorContentItem {
  id: string;
  title: string;
  subtitle?: string;
  thumbnailUrl?: string;
  href?: string;
  status?: string;
}

function extractList(raw: unknown): Record<string, unknown>[] {
  if (Array.isArray(raw)) {
    return raw.filter(
      (item): item is Record<string, unknown> =>
        typeof item === "object" && item !== null
    );
  }
  const obj = raw as {
    data?: unknown;
    content?: unknown;
    items?: unknown;
    result?: unknown;
  } | null;
  const candidate = obj?.data ?? obj?.content ?? obj?.items ?? obj?.result;
  if (!Array.isArray(candidate)) return [];
  return candidate.filter(
    (item): item is Record<string, unknown> =>
      typeof item === "object" && item !== null
  );
}

function mapLivestreamRoom(room: LivestreamRoomResponse): CreatorContentItem {
  const meta = [
    room.gameCategoryName,
    room.viewerCount != null ? `${room.viewerCount.toLocaleString("vi-VN")} người xem` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return {
    id: String(room.id),
    title: room.title || `Phòng #${room.id}`,
    subtitle: meta || room.description || undefined,
    thumbnailUrl: room.thumbnailUrl || undefined,
    href: `/livestreams/${encodeURIComponent(String(room.id))}`,
    status: room.status,
  };
}

function normalizeGenericItem(
  tab: "videos" | "posts",
  item: Record<string, unknown>,
  index: number
): CreatorContentItem {
  const rawId = item.id ?? item.videoId ?? item.postId ?? index;
  const id = String(rawId);

  if (tab === "videos") {
    return {
      id,
      title: String(item.title ?? item.name ?? `Video #${id}`),
      subtitle: String(item.gameName ?? item.category ?? item.createdAt ?? ""),
      thumbnailUrl:
        typeof item.thumbnailUrl === "string"
          ? item.thumbnailUrl
          : typeof item.coverUrl === "string"
          ? item.coverUrl
          : undefined,
      href: `/videos/${encodeURIComponent(id)}`,
      status: typeof item.status === "string" ? item.status : undefined,
    };
  }

  return {
    id,
    title: String(item.title ?? item.caption ?? item.content ?? `Bài viết #${id}`),
    subtitle: String(item.createdAt ?? item.status ?? ""),
    thumbnailUrl:
      Array.isArray(item.mediaUrls) && typeof item.mediaUrls[0] === "string"
        ? item.mediaUrls[0]
        : undefined,
    href: `/posts/${encodeURIComponent(id)}`,
    status: typeof item.status === "string" ? item.status : undefined,
  };
}

export function useProfileCreatorContent(params: {
  enabled: boolean;
  tab: CreatorContentTab;
  accountId?: number | null;
  handle: string;
  visitorMode: boolean;
}) {
  const { enabled, tab, accountId, handle, visitorMode } = params;
  const [items, setItems] = useState<CreatorContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!enabled || tab === "about" || tab === "affiliate") {
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }

    if (tab === "livestreams") {
      if (!accountId) {
        setItems([]);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const pageRes = await livestreamService.getRooms({
          creatorId: accountId,
          page: 0,
          size: 12,
        });
        const rooms = (pageRes.content ?? []).filter((room) =>
          visitorMode ? room.status === "LIVE" || room.status === "ENDED" : true
        );
        setItems(rooms.map(mapLivestreamRoom));
      } catch (err) {
        setItems([]);
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách livestream của Creator."
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!accountId && !handle) {
      setItems([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const query = new URLSearchParams();
      if (accountId) query.set("accountId", String(accountId));
      if (handle) query.set("handle", handle);
      if (visitorMode) query.set("publicOnly", "true");

      const path =
        tab === "videos"
          ? `/api/v1/videos?${query.toString()}`
          : `/api/v1/posts?${query.toString()}`;

      const raw = await getJson<unknown>(path);
      const normalized = extractList(raw)
        .filter((row) => {
          if (!visitorMode) return true;
          const status = String(row.status ?? "").toUpperCase();
          return status !== "DRAFT" && status !== "PRIVATE";
        })
        .map((row, idx) => normalizeGenericItem(tab, row, idx));

      setItems(normalized);
    } catch (err) {
      setItems([]);
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách nội dung của Creator."
      );
    } finally {
      setLoading(false);
    }
  }, [enabled, tab, accountId, handle, visitorMode]);

  useEffect(() => {
    void load();
  }, [load]);

  return { items, loading, error, reload: load };
}