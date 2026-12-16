"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Film,
  Flame,
  LogIn,
  MessageSquare,
  Plus,
  Radio,
  Sparkles,
  Users,
  X,
  ImagePlus,
} from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import { ReportTargetPayload } from "@/modules/interactions/views/InteractionPanel";
import { ReportModal } from "@/modules/reports/views/ReportModal";
import {
  PostCard,
  PostCardImageClickPayload,
} from "@/modules/posts/views/PostCard";
import { VideoCard } from "@/modules/videos/views/VideoCard";
import {
  HomeFeedTab,
  MOCK_LIVE_CHANNELS,
  useHomeFeedViewModel,
} from "../viewmodels/useHomeFeedViewModel";

const BANNED_STATUSES = new Set([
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

const DEFAULT_THUMBNAIL_FALLBACK = "/images/video-placeholder.jpg";

function isVideoHidden(video: unknown): boolean {
  if (!video || typeof video !== "object") return false;
  const item = video as Record<string, unknown>;

  if (
    item.isHidden === true ||
    item.isAuthorBanned === true ||
    item.authorBanned === true
  ) {
    return true;
  }

  for (const key of [
    "status",
    "authorStatus",
    "accountStatus",
    "creatorStatus",
  ]) {
    const val = item[key];
    if (
      typeof val === "string" &&
      BANNED_STATUSES.has(val.trim().toUpperCase())
    ) {
      return true;
    }
  }

  return false;
}

function handleImgFallback(
  e: React.SyntheticEvent<HTMLImageElement, Event>,
  fallback: string
) {
  const el = e.currentTarget;
  if (el.dataset.fallbackApplied) return;
  el.dataset.fallbackApplied = "true";
  el.src = fallback;
}

export function HomeView() {
  const router = useRouter();
  const vm = useHomeFeedViewModel();
  const [origin, setOrigin] = useState("");
  const [reportTarget, setReportTarget] = useState<ReportTargetPayload | null>(
    null
  );
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [shareBoxKey, setShareBoxKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<PostCardImageClickPayload | null>(
    null
  );

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (!openMenuKey) return;
    const handleDocClick = () => setOpenMenuKey(null);
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  }, [openMenuKey]);

  useEffect(() => {
    if (!lightbox) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
      } else if (e.key === "ArrowRight" && lightbox.images.length > 1) {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index + 1) % prev.images.length }
            : null
        );
      } else if (e.key === "ArrowLeft" && lightbox.images.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                index:
                  (prev.index - 1 + prev.images.length) % prev.images.length,
              }
            : null
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightbox]);

  const showVideos =
    vm.activeTab === "for-you" ||
    vm.activeTab === "following" ||
    vm.activeTab === "videos";

  const showPosts =
    vm.activeTab === "for-you" ||
    vm.activeTab === "following" ||
    vm.activeTab === "posts";

  const showLive = vm.activeTab === "for-you" || vm.activeTab === "live";

  const visibleHomeVideos = vm.filteredVideos.filter((v) => !isVideoHidden(v));

  const getVideoShareUrl = (videoId: string | number) =>
    origin ? `${origin}/videos/${videoId}` : `/videos/${videoId}`;

  const handleToggleShareBox = (menuKey: string) => {
    setOpenMenuKey(null);
    setCopiedKey(null);
    setShareBoxKey((prev) => (prev === menuKey ? null : menuKey));
  };

  const handleCopyVideoLink = async (
    menuKey: string,
    videoId: string | number,
    numericId?: number | null
  ) => {
    const rawUrl = getVideoShareUrl(videoId);
    const fullUrl =
      typeof window !== "undefined" && rawUrl.startsWith("/")
        ? `${window.location.origin}${rawUrl}`
        : rawUrl;

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      } else if (typeof document !== "undefined") {
        const input = document.createElement("input");
        input.value = fullUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
      }

      if (
        numericId != null &&
        typeof vm.videoVM.interactions.shareTarget === "function"
      ) {
        void vm.videoVM.interactions.shareTarget(numericId, fullUrl);
      } else {
        setCopiedNotice("Đã sao chép liên kết video.");
        window.setTimeout(() => setCopiedNotice(null), 2500);
      }

      setCopiedKey(menuKey);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === menuKey ? null : prev));
      }, 2000);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleOpenReport = (
    videoId: string | number,
    numericId: number | null | undefined,
    title?: string
  ) => {
    setOpenMenuKey(null);
    const resolvedId =
      typeof numericId === "number" && Number.isFinite(numericId)
        ? numericId
        : Number(videoId);
    if (!Number.isFinite(resolvedId)) return;
    setReportTarget({
      targetId: resolvedId,
      targetType: "VIDEO",
      title,
    });
  };

  const buildShareProps = (
    menuKey: string,
    videoId: string | number,
    numericId?: number | null
  ) => ({
    isOpen: shareBoxKey === menuKey,
    shareUrl: getVideoShareUrl(videoId),
    copied: copiedKey === menuKey,
    onToggle: () => handleToggleShareBox(menuKey),
    onCopy: () => void handleCopyVideoLink(menuKey, videoId, numericId),
    onClose: () => setShareBoxKey(null),
  });

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header
        searchValue={vm.searchKeyword}
        onSearchChange={vm.handleSearchChange}
        searchPlaceholder="Tìm game, creator hoặc cộng đồng..."
        rightActions={
          <button
            type="button"
            onClick={() => vm.postVM.openCreateComposer("")}
            className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng bài</span>
          </button>
        }
      />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-4 lg:p-6">
          {/* Center Column (8 cols) */}
          <div className="xl:col-span-8 space-y-6">
            {/* Greeting & Status */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Chào buổi tối, {vm.greetingName}.
                </h1>
                <p className="text-xs text-zinc-400 mt-1">
                  Game của bạn. Cộng đồng của bạn. Những khám phá tiếp theo trên
                  LeeMed.
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-zinc-400">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                  <span>12.8K trực tuyến</span>
                </span>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "for-you", label: "Dành cho bạn" },
                    { id: "following", label: "Đang theo dõi" },
                    { id: "videos", label: "Video" },
                    { id: "posts", label: "Bài viết" },
                    { id: "live", label: "Đang phát trực tiếp" },
                  ] as { id: HomeFeedTab; label: string }[]
                ).map((tab) => {
                  const active = vm.activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => vm.setActiveTab(tab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                        active
                          ? "bg-[#b8f53b] text-zinc-950 font-semibold"
                          : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {vm.videoVM.selectedCategoryId != null && (
                <button
                  type="button"
                  onClick={() => vm.videoVM.selectCategory(null)}
                  className="text-xs text-[#b8f53b] hover:underline cursor-pointer"
                >
                  Bỏ lọc danh mục
                </button>
              )}
            </div>

            {/* Spotlight Hero Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-gradient-to-r from-[#12161f] via-[#111827] to-[#0b1314] p-6 sm:p-8">
              <div className="max-w-lg space-y-3 relative z-10">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#b8f53b]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Tiêu điểm cộng đồng</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
                  Night City.
                  <br />
                  Những câu chuyện mới.
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300/90 leading-relaxed">
                  Khám phá highlight, góc setup, mẹo chơi và thảo luận sôi nổi từ
                  các cộng đồng game thủ trên LeeMed.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <Link
                    href="/posts"
                    className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition"
                  >
                    <span>Khám phá cộng đồng</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/videos"
                    className="h-9 px-4 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-medium text-xs inline-flex items-center gap-1.5 transition"
                  >
                    <Film className="w-3.5 h-3.5 text-[#b8f53b]" />
                    <span>Xem video nổi bật</span>
                  </Link>
                </div>
              </div>
            </section>

            {/* Error / Feedback Banners */}
            {(vm.videoVM.errorMessage || vm.postVM.errorMessage) && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300 flex items-center justify-between gap-3">
                <span>{vm.videoVM.errorMessage || vm.postVM.errorMessage}</span>
                <button
                  type="button"
                  onClick={vm.refreshAll}
                  className="px-2.5 py-1 rounded bg-red-900/70 text-white cursor-pointer shrink-0"
                >
                  Thử lại
                </button>
              </div>
            )}

            {(vm.postVM.feedbackMessage || copiedNotice) && (
              <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
                {vm.postVM.feedbackMessage || copiedNotice}
              </div>
            )}

            {/* Section 1: Daily Drop - Videos */}
            {showVideos && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#b8f53b]" />
                    <h2 className="text-base font-bold text-white">
                      Cập nhật hôm nay · Video
                    </h2>
                  </div>
                  <Link
                    href="/videos"
                    className="text-xs text-[#b8f53b] hover:underline"
                  >
                    Xem tất cả video
                  </Link>
                </div>

                {vm.videoVM.loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Array.from({ length: 2 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-64 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse"
                      />
                    ))}
                  </div>
                ) : visibleHomeVideos.length === 0 ? (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-6 text-center text-xs text-zinc-400">
                    Chưa có video phù hợp.{" "}
                    <Link
                      href="/videos"
                      className="text-[#b8f53b] hover:underline"
                    >
                      Đi tới trang Video
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {visibleHomeVideos.slice(0, 4).map((video, idx) => {
                      const menuKey = `home-item-${video.id}-${idx}`;

                      return (
                        <VideoCard
                          key={menuKey}
                          video={video}
                          variant="grid"
                          badgeText="VIDEO"
                          menuOpen={openMenuKey === menuKey}
                          onToggleMenu={() =>
                            setOpenMenuKey((prev) =>
                              prev === menuKey ? null : menuKey
                            )
                          }
                          onReport={() =>
                            handleOpenReport(
                              video.id,
                              video.numericId,
                              video.title
                            )
                          }
                          share={buildShareProps(
                            menuKey,
                            video.id,
                            video.numericId
                          )}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* Section 2: Live Now */}
            {showLive && (
              <section className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-[#b8f53b]" />
                    <h2 className="text-sm font-bold text-white">
                      Kênh đang phát trực tiếp
                    </h2>
                  </div>
                  <Link
                    href="/livestreams"
                    className="text-xs text-[#b8f53b] hover:underline"
                  >
                    Mở phòng live
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {MOCK_LIVE_CHANNELS.map((ch) => (
                    <Link
                      key={ch.id}
                      href="/livestreams"
                      className="rounded-xl border border-zinc-800/80 bg-zinc-900/60 hover:border-[#b8f53b]/50 p-3 flex items-center justify-between transition"
                    >
                      <div>
                        <p className="font-semibold text-white">{ch.name}</p>
                        <p className="text-[11px] text-zinc-400">{ch.game}</p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#b8f53b]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#b8f53b]" />
                        {ch.viewers}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Section 3: Community Posts */}
            {showPosts && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#b8f53b]" />
                    <h2 className="text-base font-bold text-white">
                      Bài viết từ cộng đồng
                    </h2>
                  </div>
                  <Link
                    href="/posts"
                    className="text-xs text-[#b8f53b] hover:underline"
                  >
                    Xem tất cả bài viết
                  </Link>
                </div>

                {vm.postVM.loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 2 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-36 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse"
                      />
                    ))}
                  </div>
                ) : vm.filteredPosts.length === 0 ? (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-6 text-center text-xs text-zinc-400">
                    Chưa có bài viết nào.{" "}
                    <button
                      type="button"
                      onClick={() => vm.postVM.openCreateComposer("")}
                      className="text-[#b8f53b] hover:underline cursor-pointer"
                    >
                      Đăng bài đầu tiên
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {vm.filteredPosts.slice(0, 4).map((post) => {
                      const shareUrl = origin
                        ? `${origin}/posts?postId=${post.id}`
                        : `/posts?postId=${post.id}`;

                      return (
                        <PostCard
                          key={post.id}
                          post={post}
                          interactions={vm.postVM.interactions}
                          shareUrl={shareUrl}
                          onImageClick={setLightbox}
                          onReport={setReportTarget}
                          fallbackImageSrc={DEFAULT_THUMBNAIL_FALLBACK}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Sidebar (4 cols) */}
          <aside className="xl:col-span-4 space-y-5">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Đang phát trên LeeMed
                </h3>
                <Link
                  href="/livestreams"
                  className="text-[11px] text-[#b8f53b] hover:underline"
                >
                  Xem tất cả
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                {MOCK_LIVE_CHANNELS.map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-white">{ch.name}</p>
                      <p className="text-[11px] text-zinc-500">{ch.game}</p>
                    </div>
                    <span className="text-[11px] text-zinc-400">
                      {ch.viewers}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Kênh đã đăng ký
              </h3>
              <div className="space-y-2.5 text-xs">
                {MOCK_LIVE_CHANNELS.filter((c) => c.subscribed).map((ch) => (
                  <div
                    key={ch.id}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="font-medium text-white">{ch.name}</p>
                      <p className="text-[11px] text-zinc-500">
                        Đã theo dõi · Đang phát trực tiếp
                      </p>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Tìm cộng đồng của bạn
                </h3>
                <Users className="w-4 h-4 text-zinc-500" />
              </div>
              <p className="text-[11px] text-zinc-500">
                Thế giới rộng lớn, đồng đội tuyệt vời.
              </p>
              <div className="space-y-2.5 text-xs">
                {vm.suggestedCommunities.map((comm) => {
                  const joined = vm.joinedCommunities.has(comm.name);
                  return (
                    <div
                      key={comm.id}
                      className="flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-medium text-white">{comm.name}</p>
                        <p className="text-[11px] text-zinc-500">
                          {comm.membersLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => vm.toggleJoinCommunity(comm.name)}
                        title={joined ? "Đã tham gia" : "Tham gia cộng đồng"}
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center transition cursor-pointer ${
                          joined
                            ? "border-[#b8f53b]/40 bg-[#b8f53b]/15 text-[#b8f53b]"
                            : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-[#b8f53b] hover:text-[#b8f53b]"
                        }`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
              <Link
                href="/game-categories"
                className="inline-block pt-1 text-xs text-[#b8f53b] hover:underline"
              >
                Khám phá tất cả danh mục game →
              </Link>
            </div>
          </aside>
        </main>
      </div>

      <Footer />

      {/* Lightbox xem ảnh phóng to */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center gap-3"
          >
            <div className="w-full flex items-center justify-between text-xs text-zinc-300">
              <span>
                {lightbox.caption ? `${lightbox.caption} · ` : ""}
                Ảnh {lightbox.index + 1} / {lightbox.images.length}
              </span>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                title="Đóng (ESC)"
                className="p-2 rounded-lg bg-zinc-900/90 border border-zinc-800 text-zinc-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center">
              {lightbox.images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? {
                            ...prev,
                            index:
                              (prev.index - 1 + prev.images.length) %
                              prev.images.length,
                          }
                        : null
                    )
                  }
                  title="Ảnh trước"
                  className="absolute left-2 z-10 p-2.5 rounded-full bg-zinc-900/85 border border-zinc-700 text-white hover:border-[#b8f53b] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}

              <img
                src={lightbox.images[lightbox.index]}
                alt={`Ảnh phóng to ${lightbox.index + 1}`}
                onError={(e) => handleImgFallback(e, DEFAULT_THUMBNAIL_FALLBACK)}
                className="max-h-[82vh] max-w-full rounded-2xl object-contain border border-zinc-800 bg-zinc-950"
              />

              {lightbox.images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setLightbox((prev) =>
                      prev
                        ? {
                            ...prev,
                            index: (prev.index + 1) % prev.images.length,
                          }
                        : null
                    )
                  }
                  title="Ảnh tiếp theo"
                  className="absolute right-2 z-10 p-2.5 rounded-full bg-zinc-900/85 border border-zinc-700 text-white hover:border-[#b8f53b] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Auth Prompt Modal */}
      {vm.postVM.authPromptOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Yêu cầu đăng nhập
              </h2>
              <button
                type="button"
                onClick={vm.postVM.closeAuthPrompt}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Bạn cần đăng nhập để sử dụng chức năng đăng bài viết.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={vm.postVM.closeAuthPrompt}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Để sau
              </button>
              <button
                type="button"
                onClick={() => {
                  vm.postVM.closeAuthPrompt();
                  router.push("/login");
                }}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Đăng nhập ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {vm.postVM.composerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Tạo bài viết mới
              </h2>
              <button
                type="button"
                onClick={vm.postVM.closeComposer}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Nội dung
              </label>
              <textarea
                rows={4}
                value={vm.postVM.draftContent}
                onChange={(e) => vm.postVM.setDraftContent(e.target.value)}
                placeholder="Chia sẻ suy nghĩ, góc setup hoặc trận đấu của bạn..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-white outline-none focus:border-[#b8f53b]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-zinc-400">
                Đường dẫn hình ảnh (tùy chọn)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={vm.postVM.newImageUrlInput}
                  onChange={(e) => vm.postVM.setNewImageUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      vm.postVM.addDraftImageUrl();
                    }
                  }}
                  placeholder="https://example.com/image.png"
                  className="flex-1 h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
                <button
                  type="button"
                  onClick={vm.postVM.addDraftImageUrl}
                  className="h-9 px-3 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-xs text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Thêm</span>
                </button>
              </div>

              {vm.postVM.draftImageUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {vm.postVM.draftImageUrls.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900 aspect-video"
                    >
                      <img
                        src={url}
                        alt={`Xem trước ${idx + 1}`}
                        onError={(e) =>
                          handleImgFallback(e, DEFAULT_THUMBNAIL_FALLBACK)
                        }
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => vm.postVM.removeDraftImageUrl(idx)}
                        className="absolute top-1 right-1 p-1 rounded bg-black/75 text-white hover:text-red-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={vm.postVM.closeComposer}
                disabled={vm.postVM.submitting}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={vm.postVM.submitPost}
                disabled={vm.postVM.submitting}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs disabled:opacity-50 cursor-pointer"
              >
                {vm.postVM.submitting ? "Đang lưu..." : "Đăng bài viết"}
              </button>
            </div>
          </div>
        </div>
      )}

      {reportTarget && (
        <ReportModal
          open={Boolean(reportTarget)}
          targetId={reportTarget.targetId}
          targetType={reportTarget.targetType}
          targetTitle={reportTarget.title}
          onClose={() => setReportTarget(null)}
        />
      )}
    </div>
  );
}