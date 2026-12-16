"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Coins,
  UserPlus,
  Check,
  Play,
  Pause,
  Film,
  Home,
  Radio,
  Gamepad2,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  MessageSquare,
  Send,
  Pencil,
  Trash2,
  Heart,
  Share2,
} from "lucide-react";
import { profileService } from "@/modules/profile/models/profile.service";
import { ReportButton } from "@/modules/reports/views/ReportButton";
import { VideoDetailItemVM, useVideoDetailViewModel } from "../viewmodels/useVideoDetailViewModel";

interface VideoDetailViewProps {
  videoId: string;
}

const COMMENTS_BATCH_SIZE = 15;

interface RawInteractionComment {
  id: number;
  accountId?: number | string | null;
  authorName?: string;
  authorAvatarUrl?: string;
  content?: string;
  createdAtText?: string;
}

interface CommentAuthorInfo {
  username?: string | null;
  displayName?: string | null;
  avatarUrl?: string | null;
}

function resolveAvatarUrl(url?: string | null, seed?: string | null): string {
  const trimmed = url?.trim();
  if (trimmed) return trimmed;
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-profile");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

function extractCommentAuthor(res: unknown): CommentAuthorInfo {
  const wrapper = res as { data?: unknown; result?: unknown } | null;
  const raw = (wrapper?.data ?? wrapper?.result ?? res) as {
    username?: string | null;
    displayName?: string | null;
    fullName?: string | null;
    name?: string | null;
    avatarUrl?: string | null;
    avatar?: string | null;
  } | null;

  return {
    username: raw?.username?.trim() || null,
    displayName:
      raw?.displayName?.trim() ||
      raw?.fullName?.trim() ||
      raw?.name?.trim() ||
      null,
    avatarUrl: raw?.avatarUrl?.trim() || raw?.avatar?.trim() || null,
  };
}

const HIDDEN_STATUSES = new Set([
  "BANNED",
  "BAN",
  "SUSPENDED",
  "DISABLED",
  "LOCKED",
  "DEACTIVATED",
  "INACTIVE",
  "DELETED",
  "HIDDEN",
  "REMOVED",
]);

function isVideoHiddenItem(item: unknown): boolean {
  if (!item || typeof item !== "object") return false;
  const record = item as Record<string, unknown>;
  if (
    record.isHidden === true ||
    record.isAuthorBanned === true ||
    record.authorBanned === true
  ) {
    return true;
  }
  for (const key of ["status", "authorStatus", "accountStatus", "creatorStatus"]) {
    const val = record[key];
    if (typeof val === "string" && HIDDEN_STATUSES.has(val.trim().toUpperCase())) {
      return true;
    }
  }
  return false;
}

function getCreatorDisplayName(item: unknown): string {
  if (!item || typeof item !== "object") return "Người dùng LeeMed";
  const record = item as Record<string, unknown>;

  for (const key of ["creatorName", "authorName", "displayName", "username", "userName", "fullName"]) {
    const val = record[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }

  for (const nestedKey of ["creator", "author", "user", "account"]) {
    const nested = record[nestedKey];
    if (nested && typeof nested === "object") {
      const obj = nested as Record<string, unknown>;
      for (const k of ["displayName", "fullName", "name", "username", "userName"]) {
        const v = obj[k];
        if (typeof v === "string" && v.trim().length > 0) {
          return v.trim();
        }
      }
    }
  }

  return "Người dùng LeeMed";
}

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "00:00";
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function getViewsLabel(item: VideoDetailItemVM): string {
  if (item.viewsText) return item.viewsText;
  const count =
    typeof item.viewCount === "number" && Number.isFinite(item.viewCount)
      ? item.viewCount
      : typeof item.views === "number" && Number.isFinite(item.views)
        ? item.views
        : 0;
  return `${count} lượt xem`;
}

function getDurationLabel(item: VideoDetailItemVM): string {
  if (item.durationText) return item.durationText;
  if (typeof item.durationSeconds === "number" && item.durationSeconds > 0) {
    return formatClock(item.durationSeconds);
  }
  return "05:00";
}

export function VideoDetailView({ videoId }: VideoDetailViewProps) {
  const vm = useVideoDetailViewModel(videoId);
  const interactionsRef = useRef(vm.interactions);
  interactionsRef.current = vm.interactions;

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hideControlsTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  const [visibleCount, setVisibleCount] = useState<number>(COMMENTS_BATCH_SIZE);

  const combinedError = vm.errorMessage || vm.interactions.errorMessage;
  const isCurrentVideoHidden = vm.video ? isVideoHiddenItem(vm.video) : false;
  const visibleRecommended = vm.recommendedVideos.filter(
    (item) => !isVideoHiddenItem(item)
  );
  const creatorDisplayName = vm.video ? getCreatorDisplayName(vm.video) : "Người dùng LeeMed";

  const targetId = vm.numericVideoId;
  const summary =
    targetId != null
      ? (vm.interactions.summaries?.[targetId] ?? {
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
          isLiked: false,
        })
      : {
          likesCount: 0,
          commentsCount: 0,
          sharesCount: 0,
          isLiked: false,
        };

  const allComments = (
    targetId != null ? (vm.interactions.commentsMap?.[targetId] ?? []) : []
  ) as RawInteractionComment[];
  const [commentAuthorMap, setCommentAuthorMap] = useState<
    Record<number, CommentAuthorInfo>
  >({});
  const fetchedAuthorIdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    const missingIds = Array.from(
      new Set(
        allComments
          .map((c) => Number(c.accountId))
          .filter(
            (id) =>
              Number.isFinite(id) &&
              id > 0 &&
              !fetchedAuthorIdsRef.current.has(id)
          )
      )
    );

    if (missingIds.length === 0) return;

    let cancelled = false;

    Promise.allSettled(
      missingIds.map(async (id) => {
        const res = await profileService.getProfileByAccountId(id);
        return { id, info: extractCommentAuthor(res) };
      })
    ).then((results) => {
      if (cancelled) return;
      setCommentAuthorMap((prev) => {
        const next = { ...prev };
        for (const r of results) {
          if (r.status === "fulfilled") {
            fetchedAuthorIdsRef.current.add(r.value.id);
            next[r.value.id] = r.value.info;
          }
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [allComments]);

  const loadingComments = Boolean(
    targetId != null ? vm.interactions.loadingCommentsMap?.[targetId] : false
  );
  const submittingComment = Boolean(
    targetId != null ? vm.interactions.submittingCommentMap?.[targetId] : false
  );
  const commentDraft =
    targetId != null ? (vm.interactions.commentInputs?.[targetId] ?? "") : "";

  useEffect(() => {
    setVisibleCount(COMMENTS_BATCH_SIZE);
    if (targetId == null || isCurrentVideoHidden) return;

    const currentVm = interactionsRef.current as unknown as {
      commentsMap?: Record<number, unknown[]>;
      toggleComments?: (id: number) => void;
    };

    const hasLoaded = Array.isArray(currentVm.commentsMap?.[targetId]);
    if (!hasLoaded && typeof currentVm.toggleComments === "function") {
      currentVm.toggleComments(targetId);
    }
  }, [targetId, isCurrentVideoHidden]);

  const handleCommentScroll = useCallback(
    (el: HTMLDivElement) => {
      if (allComments.length <= visibleCount) return;
      const reachedBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 24;
      if (reachedBottom) {
        setVisibleCount((prev) => Math.min(allComments.length, prev + COMMENTS_BATCH_SIZE));
      }
    },
    [allComments.length, visibleCount]
  );

  const scheduleHideControls = () => {
    if (hideControlsTimerRef.current) {
      window.clearTimeout(hideControlsTimerRef.current);
    }
    setShowControls(true);
    hideControlsTimerRef.current = window.setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused) {
        setShowControls(false);
      }
    }, 2400);
  };

  useEffect(() => {
    return () => {
      if (hideControlsTimerRef.current) {
        window.clearTimeout(hideControlsTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setShowControls(true);
  }, [videoId, vm.video?.videoUrl]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !vm.video?.videoUrl || vm.loading || isCurrentVideoHidden) return;

    el.muted = true;
    el.volume = volume;
    setIsMuted(true);

    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.catch(() => {
        setIsPlaying(false);
        setShowControls(true);
      });
    }
  }, [videoId, vm.video?.videoUrl, vm.loading, isCurrentVideoHidden]);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
    scheduleHideControls();
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.muted || el.volume === 0) {
      const targetVol = volume > 0 ? volume : 0.8;
      el.muted = false;
      el.volume = targetVol;
      setVolume(targetVol);
      setIsMuted(false);
    } else {
      el.muted = true;
      setIsMuted(true);
    }
    scheduleHideControls();
  };

  const handleVolumeChange = (nextVal: number) => {
    const el = videoRef.current;
    const clamped = Math.max(0, Math.min(1, nextVal));
    setVolume(clamped);
    if (el) {
      el.volume = clamped;
      el.muted = clamped === 0;
    }
    setIsMuted(clamped === 0);
    scheduleHideControls();
  };

  const handleSeek = (nextSec: number) => {
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = nextSec;
    setCurrentTime(nextSec);
    scheduleHideControls();
  };

  const toggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn fullscreen
    }
    scheduleHideControls();
  };

  const effectiveDuration =
    duration > 0
      ? duration
      : typeof vm.video?.durationSeconds === "number" && vm.video.durationSeconds > 0
        ? vm.video.durationSeconds
        : 0;

  const progressPercent =
    effectiveDuration > 0 ? Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100)) : 0;

  const volumePercent = isMuted ? 0 : Math.round(volume * 100);

  const visibleComments = allComments.slice(0, visibleCount);
  const hasMoreComments = allComments.length > visibleCount;
  const shareUrl = typeof window !== "undefined" ? window.location.href : undefined;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Top Bar */}
      <header className="h-14 px-4 lg:px-6 border-b border-zinc-900 bg-[#09090b]/95 sticky top-0 z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2 font-bold text-base text-white">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#b8f53b] text-black text-xs font-extrabold">
              L
            </span>
            <span>LeeMed</span>
          </Link>

          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-[#b8f53b] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Video</span>
            {vm.video?.gameCategoryName && !isCurrentVideoHidden && (
              <>
                <span className="text-zinc-600">/</span>
                <span className="text-zinc-300">{vm.video.gameCategoryName}</span>
              </>
            )}
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/videos"
            className="h-8 px-3 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center"
          >
            + Danh sách video
          </Link>
          <Link
            href="/login"
            className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 inline-flex items-center"
          >
            Tài khoản
          </Link>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Icon Rail */}
        <aside className="hidden md:flex w-12 shrink-0 flex-col items-center py-4 gap-3 border-r border-zinc-900 bg-zinc-950/60">
          <Link
            href="/"
            title="Trang chủ"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900"
          >
            <Home className="w-4 h-4" />
          </Link>
          <Link
            href="/videos"
            title="Video"
            className="w-8 h-8 rounded-lg flex items-center justify-center bg-zinc-900 text-[#b8f53b] border border-zinc-800"
          >
            <Film className="w-4 h-4" />
          </Link>
          <span
            title="Livestream"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500"
          >
            <Radio className="w-4 h-4" />
          </span>
          <span
            title="Danh mục game"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-500"
          >
            <Gamepad2 className="w-4 h-4" />
          </span>
        </aside>

        {/* Main Watch Content */}
        <main className="flex-1 max-w-[1440px] w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Player + Meta + Like/Share/Report + Info Cards + Comments */}
          <div className="lg:col-span-8 space-y-5">
            {vm.loading && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-sm text-zinc-400">
                Đang tải video #{videoId}...
              </div>
            )}

            {!vm.loading && combinedError && (
              <div className="rounded-2xl border border-red-800/70 bg-red-950/60 p-6 space-y-3 text-sm text-red-300">
                <p>{combinedError}</p>
                <button
                  type="button"
                  onClick={vm.retry}
                  className="h-9 px-4 rounded-lg bg-red-900 text-white text-xs cursor-pointer"
                >
                  Thử lại
                </button>
              </div>
            )}

            {!vm.loading && !combinedError && isCurrentVideoHidden && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center space-y-2">
                <p className="text-sm font-semibold text-zinc-200">
                  Video hiện không khả dụng
                </p>
                <p className="text-xs text-zinc-400">
                  Nội dung này đã bị ẩn hoặc thuộc tài khoản đã ngừng hoạt động.
                </p>
              </div>
            )}

            {vm.interactions.feedbackMessage && !isCurrentVideoHidden && (
              <div className="rounded-xl border border-[#b8f53b]/30 bg-[#b8f53b]/10 px-4 py-2.5 text-xs text-[#b8f53b]">
                {vm.interactions.feedbackMessage}
              </div>
            )}

            {!vm.loading && vm.video && !isCurrentVideoHidden && (
              <>
                {/* Modern Custom Player */}
                <div
                  ref={wrapperRef}
                  onMouseMove={scheduleHideControls}
                  onMouseLeave={() => {
                    if (isPlaying) setShowControls(false);
                  }}
                  className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-zinc-800/90 shadow-2xl select-none"
                >
                  <video
                    ref={videoRef}
                    src={vm.video.videoUrl}
                    poster={vm.video.thumbnailUrl}
                    autoPlay
                    muted
                    playsInline
                    onClick={togglePlay}
                    onLoadedMetadata={(e) => {
                      if (Number.isFinite(e.currentTarget.duration)) {
                        setDuration(e.currentTarget.duration);
                      }
                    }}
                    onTimeUpdate={(e) => {
                      setCurrentTime(e.currentTarget.currentTime);
                    }}
                    onPlay={() => {
                      setIsPlaying(true);
                      void vm.recordView();
                      scheduleHideControls();
                    }}
                    onPause={() => {
                      setIsPlaying(false);
                      setShowControls(true);
                    }}
                    onEnded={() => {
                      setIsPlaying(false);
                      setShowControls(true);
                    }}
                    className="w-full h-full object-contain cursor-pointer"
                  />

                  {/* Center Play Button when Paused */}
                  {!isPlaying && (
                    <button
                      type="button"
                      onClick={togglePlay}
                      aria-label="Phát video"
                      className="z-20 absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 shadow-[0_0_35px_rgba(184,245,59,0.45)] flex items-center justify-center transition transform hover:scale-105 cursor-pointer"
                    >
                      <Play className="w-7 h-7 fill-zinc-950 ml-0.5" />
                    </button>
                  )}

                  {/* Bottom Custom Control Bar */}
                  <div
                    className={`z-20 absolute inset-x-0 bottom-0 pt-10 pb-3 px-3.5 bg-gradient-to-t from-black/90 via-black/65 to-transparent transition-opacity duration-200 ${
                      showControls || !isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                  >
                    {/* Seek Progress Bar */}
                    <div className="group/bar relative h-4 flex items-center cursor-pointer mb-1.5">
                      <div className="w-full h-1 group-hover/bar:h-1.5 rounded-full bg-white/20 overflow-hidden transition-all">
                        <div
                          className="h-full bg-[#b8f53b] rounded-full"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={effectiveDuration || 100}
                        step={0.1}
                        value={Math.min(currentTime, effectiveDuration || 100)}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        aria-label="Thanh tua video"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </div>

                    {/* Controls Row */}
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? "Tạm dừng" : "Phát"}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-[#b8f53b] text-white hover:text-zinc-950 flex items-center justify-center transition cursor-pointer"
                        >
                          {isPlaying ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>

                        {/* Mute + Volume Slider */}
                        <div className="flex items-center gap-1.5 group/vol">
                          <button
                            type="button"
                            onClick={toggleMute}
                            aria-label={isMuted ? "Bật tiếng" : "Tắt tiếng"}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                              isMuted
                                ? "bg-[#b8f53b] text-zinc-950"
                                : "bg-white/10 hover:bg-white/20 text-white"
                            }`}
                          >
                            {isMuted ? (
                              <VolumeX className="w-4 h-4" />
                            ) : (
                              <Volume2 className="w-4 h-4" />
                            )}
                          </button>

                          <div className="relative w-20 h-4 flex items-center">
                            <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
                              <div
                                className="h-full bg-[#b8f53b] rounded-full"
                                style={{ width: `${volumePercent}%` }}
                              />
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.02}
                              value={isMuted ? 0 : volume}
                              onChange={(e) => handleVolumeChange(Number(e.target.value))}
                              aria-label="Âm lượng"
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                          </div>
                        </div>

                        {/* Time Readout */}
                        <span className="text-[11px] font-mono text-zinc-300 ml-1">
                          {formatClock(currentTime)} /{" "}
                          {effectiveDuration > 0
                            ? formatClock(effectiveDuration)
                            : getDurationLabel(vm.video)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="hidden sm:inline text-[11px] text-zinc-400">
                          {getViewsLabel(vm.video)}
                        </span>
                        <button
                          type="button"
                          onClick={() => void toggleFullscreen()}
                          aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
                          className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                        >
                          {isFullscreen ? (
                            <Minimize className="w-4 h-4" />
                          ) : (
                            <Maximize className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Title + Creator + Follow + Like/Share/Report */}
                <div className="space-y-3">
                  <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                    {vm.video.title}
                  </h1>

                  <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-zinc-900">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-bold text-[#b8f53b]">
                        {creatorDisplayName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <span>{creatorDisplayName}</span>
                          <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-[#b8f53b]">
                            {vm.video.gameCategoryName || "Cộng đồng Game"}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          {getViewsLabel(vm.video)} • {getDurationLabel(vm.video)} •{" "}
                          {vm.video.createdAtText || "Vừa xong"} • ID #{vm.video.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={vm.toggleFollow}
                        className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                          vm.isFollowing
                            ? "bg-[#b8f53b] text-zinc-950"
                            : "bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-800"
                        }`}
                      >
                        {vm.isFollowing ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đang theo dõi</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Theo dõi</span>
                          </>
                        )}
                      </button>

                      <span className="h-9 px-3 rounded-lg bg-zinc-950 border border-zinc-800/80 text-xs text-zinc-400 inline-flex items-center gap-1.5">
                        <Coins className="w-3.5 h-3.5 text-[#b8f53b]" />
                        <span>Ủng hộ creator</span>
                      </span>
                    </div>
                  </div>

                  {/* Thanh Thích · Chia sẻ · Báo cáo của video */}
                  {targetId != null && (
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-xl border border-zinc-800/80 bg-zinc-950 px-4 py-2.5 text-[11px] text-zinc-400">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                        <button
                          type="button"
                          disabled={Boolean(vm.interactions.likingMap?.[targetId])}
                          onClick={() => vm.interactions.toggleLike(targetId)}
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
                          disabled={Boolean(vm.interactions.sharingMap?.[targetId])}
                          onClick={() => vm.interactions.shareTarget(targetId, shareUrl)}
                          className="inline-flex items-center gap-1 whitespace-nowrap hover:text-white transition cursor-pointer"
                        >
                          <Share2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Chia sẻ</span>
                          <span>·</span>
                          <span>{summary.sharesCount}</span>
                        </button>
                      </div>

                      <ReportButton
                        targetId={targetId}
                        targetType="VIDEO"
                        targetTitle={vm.video.title}
                        label="Báo cáo"
                        className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] text-zinc-400 hover:text-red-400 transition cursor-pointer"
                      />
                    </div>
                  )}
                </div>

                {/* Two Info Cards Below Video */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-2">
                    <h2 className="text-xs font-semibold text-white">
                      Về {creatorDisplayName}
                    </h2>
                    <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-line">
                      {vm.video.description ||
                        "Chia sẻ highlight, hướng dẫn chiến thuật và khoảnh khắc đáng nhớ cùng cộng đồng LeeMed."}
                    </p>
                  </div>

                  <div className="rounded-xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <h2 className="font-semibold text-white">Thông tin video</h2>
                      <span className="text-[11px] text-[#b8f53b]">
                        {vm.video.gameCategoryName || "Game"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400">
                      Mã video: <span className="text-zinc-200">#{vm.video.id}</span>
                    </p>
                    <p className="text-xs text-zinc-400">
                      Thời lượng:{" "}
                      <span className="text-zinc-200">{getDurationLabel(vm.video)}</span>
                    </p>
                    <p className="text-xs text-zinc-400">
                      Lượt xem: <span className="text-zinc-200">{getViewsLabel(vm.video)}</span>
                    </p>
                    <p className="text-xs text-zinc-400">
                      Danh mục:{" "}
                      <span className="text-zinc-200">
                        {vm.video.gameCategoryName ||
                          `#${vm.video.gameCategoryId ?? "Chưa phân loại"}`}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Khu vực Bình luận thiết kế riêng: tự hiện, mỗi lần 15 comment, cuộn xuống hiện thêm 15 */}
                {targetId != null && (
                  <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                      <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[#b8f53b]" />
                        <h2 className="text-sm font-bold text-white">Bình luận</h2>
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        Hiển thị {visibleComments.length} / {allComments.length} bình luận
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentDraft}
                        onChange={(e) => vm.interactions.setCommentInput(targetId, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            vm.interactions.addComment(targetId);
                          }
                        }}
                        placeholder="Viết bình luận của bạn..."
                        className="flex-1 h-9 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-[#b8f53b]"
                      />
                      <button
                        type="button"
                        disabled={submittingComment || !commentDraft.trim()}
                        onClick={() => vm.interactions.addComment(targetId)}
                        className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi</span>
                      </button>
                    </div>

                    {loadingComments && visibleComments.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-3">Đang tải bình luận...</p>
                    ) : visibleComments.length === 0 ? (
                      <p className="text-xs text-zinc-500 py-3">
                        Chưa có bình luận nào. Hãy là người đầu tiên bình luận!
                      </p>
                    ) : (
                      <div
                        onScroll={(e) => handleCommentScroll(e.currentTarget)}
                        className="max-h-96 overflow-y-auto space-y-2.5 pr-1"
                      >
                        {visibleComments.map((comment) => {
                          const numericAccountId =
                            comment.accountId != null && Number.isFinite(Number(comment.accountId))
                              ? Number(comment.accountId)
                              : null;
                          const authorInfo =
                            numericAccountId != null ? commentAuthorMap[numericAccountId] : undefined;
                        
                          const cleanUsername = (authorInfo?.username || "").replace(/^@/, "");
                          const resolvedAuthorName =
                            authorInfo?.displayName?.trim() ||
                            comment.authorName?.trim() ||
                            cleanUsername ||
                            (numericAccountId != null ? `Hồ sơ #${numericAccountId}` : "Người dùng LeeMed");
                        
                          const resolvedAvatarUrl = resolveAvatarUrl(
                            authorInfo?.avatarUrl ?? comment.authorAvatarUrl,
                            cleanUsername ||
                              (numericAccountId != null ? `profile-${numericAccountId}` : resolvedAuthorName)
                          );
                        
                          const isCommentOwner =
                            vm.interactions.currentUserId != null &&
                            numericAccountId === Number(vm.interactions.currentUserId);
                          const isEditingThis = vm.interactions.editingCommentId === comment.id;
                        
                          return (
                            <div
                              key={comment.id}
                              className="flex items-start gap-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/70 p-3"
                            >
                              <img
                                src={resolvedAvatarUrl}
                                alt={resolvedAuthorName}
                                className="w-7 h-7 rounded-full bg-zinc-900 border border-zinc-800 object-cover shrink-0"
                              />
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs font-semibold text-white">
                                      {resolvedAuthorName}
                                    </span>
                                    <span className="text-[10px] text-zinc-500">
                                      {comment.createdAtText || "Vừa xong"}
                                    </span>
                                  </div>

                                  {!isEditingThis && (
                                    <div className="flex items-center gap-1">
                                      {!isCommentOwner && (
                                        <ReportButton
                                          targetId={comment.id}
                                          targetType="COMMENT"
                                          targetTitle={
                                            (comment.content ?? "").slice(0, 60) ||
                                            comment.authorName
                                          }
                                          label=""
                                          className="p-1 text-zinc-500 hover:text-red-400 transition cursor-pointer"
                                        />
                                      )}
                                      {isCommentOwner && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              vm.interactions.startEditComment({
                                                ...comment,
                                                accountId:
                                                  typeof comment.accountId === "number"
                                                    ? comment.accountId
                                                    : comment.accountId != null &&
                                                        Number.isFinite(Number(comment.accountId))
                                                      ? Number(comment.accountId)
                                                      : 0,
                                                authorName: comment.authorName ?? "Người dùng LeeMed",
                                                authorAvatarUrl: comment.authorAvatarUrl ?? "",
                                                content: comment.content ?? "",
                                                createdAtText: comment.createdAtText ?? "Vừa xong",
                                              } as Parameters<typeof vm.interactions.startEditComment>[0])
                                            }
                                            title="Sửa bình luận"
                                            className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                                          >
                                            <Pencil className="w-3 h-3" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() =>
                                              vm.interactions.deleteComment(targetId, comment.id)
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
                                      value={vm.interactions.editingCommentDraft}
                                      onChange={(e) =>
                                        vm.interactions.setEditingCommentDraft(e.target.value)
                                      }
                                      className="flex-1 h-7 rounded border border-zinc-700 bg-zinc-950 px-2.5 text-xs text-white outline-none focus:border-[#b8f53b]"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => vm.interactions.updateComment(targetId, comment.id)}
                                      className="h-7 px-2.5 rounded bg-[#b8f53b] text-zinc-950 font-semibold text-[11px] cursor-pointer"
                                    >
                                      Lưu
                                    </button>
                                    <button
                                      type="button"
                                      onClick={vm.interactions.cancelEditComment}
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

                        {hasMoreComments && (
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleCount((prev) =>
                                Math.min(allComments.length, prev + COMMENTS_BATCH_SIZE)
                              )
                            }
                            className="w-full py-1.5 text-[11px] text-[#b8f53b] hover:underline text-center cursor-pointer"
                          >
                            Cuộn xuống hoặc bấm để xem thêm 15 bình luận
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </>
            )}
          </div>

          {/* Right Column: Recommended Videos */}
          <aside className="lg:col-span-4 rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <h2 className="text-sm font-bold text-white">Video đề xuất</h2>
              <Link
                href="/videos"
                className="text-[11px] text-[#b8f53b] hover:underline"
              >
                Xem tất cả
              </Link>
            </div>

            {visibleRecommended.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">
                Chưa có video đề xuất khác.
              </p>
            ) : (
              <div className="space-y-3">
                {visibleRecommended.map((item) => (
                  <Link
                    key={item.id}
                    href={`/videos/${item.id}`}
                    className="group flex gap-3 p-2 rounded-xl hover:bg-zinc-900/80 border border-transparent hover:border-zinc-800 transition"
                  >
                    <div className="relative w-32 aspect-video shrink-0 rounded-lg overflow-hidden bg-zinc-900">
                      <img
                        src={item.thumbnailUrl || "/images/video-placeholder.jpg"}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-[10px] font-medium text-white">
                        {getDurationLabel(item)}
                      </span>
                      <span className="w-7 h-7 rounded-full bg-black/70 flex items-center justify-center text-white absolute inset-0 m-auto">
                        <Play className="w-3.5 h-3.5 fill-white" />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <h3 className="text-xs font-semibold text-zinc-100 group-hover:text-[#b8f53b] line-clamp-2 leading-snug transition">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {getCreatorDisplayName(item)}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {getViewsLabel(item)} • {item.createdAtText || "Vừa xong"}
                      </p>
                      <p className="text-[10px] text-[#b8f53b]/90 truncate">
                        {item.gameCategoryName || "Cộng đồng Game"}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </main>
      </div>
    </div>
  );
}