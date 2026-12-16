"use client";

import { useEffect, useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import {
  canUploadVideoByRole,
  getStoredSession,
} from "@/modules/auth/models/auth.session";
import { ReportTargetPayload } from "@/modules/interactions/views/InteractionPanel";
import { ReportModal } from "@/modules/reports/views/ReportModal";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import { useVideoListViewModel } from "../viewmodels/useVideoListViewModel";
import { UploadVideoModal } from "./UploadVideoModal";
import { VideoCard } from "./VideoCard";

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

function getVideoCategoryName(
  video: unknown,
  categories: Array<{
    id?: number | string | null;
    label?: string;
    name?: string;
  }>
): string {
  if (!video || typeof video !== "object") return "Cộng đồng Game";
  const item = video as Record<string, unknown>;

  if (
    typeof item.gameCategoryName === "string" &&
    item.gameCategoryName.trim().length > 0
  ) {
    return item.gameCategoryName.trim();
  }

  const rawCatId = item.gameCategoryId ?? item.categoryId;
  if (rawCatId != null && String(rawCatId).trim() !== "") {
    const matched = categories.find(
      (c) => c.id != null && String(c.id) === String(rawCatId)
    );
    const matchedName = matched?.label || matched?.name;
    if (typeof matchedName === "string" && matchedName.trim().length > 0) {
      return matchedName.trim();
    }
  }

  return "Cộng đồng Game";
}

function getVideoViewCount(video: unknown): number {
  if (!video || typeof video !== "object") return 0;
  const item = video as Record<string, unknown>;

  for (const key of ["viewCount", "views"]) {
    const raw = item[key];
    if (typeof raw === "number" && Number.isFinite(raw)) {
      return Math.max(0, Math.floor(raw));
    }
    if (typeof raw === "string" && raw.trim() !== "") {
      const parsed = Number(raw.replace(/[^\d.-]/g, ""));
      if (Number.isFinite(parsed)) {
        return Math.max(0, Math.floor(parsed));
      }
    }
  }

  return 0;
}

export function VideosView() {
  const vm = useVideoListViewModel(9);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [canUploadVideo, setCanUploadVideo] = useState(false);
  const [reportTarget, setReportTarget] = useState<ReportTargetPayload | null>(
    null
  );
  const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);
  const [shareBoxKey, setShareBoxKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const syncRole = () => {
      const { role } = getStoredSession();
      setCanUploadVideo(canUploadVideoByRole(role));
    };
    syncRole();
    window.addEventListener("storage", syncRole);
    return () => window.removeEventListener("storage", syncRole);
  }, []);

  useEffect(() => {
    if (!openMenuKey) return;
    const handleDocClick = () => setOpenMenuKey(null);
    document.addEventListener("click", handleDocClick);
    return () => document.removeEventListener("click", handleDocClick);
  }, [openMenuKey]);

  const visibleVideos = vm.feedVideos.filter((video) => !isVideoHidden(video));
  const combinedError = vm.errorMessage || vm.interactions.errorMessage;
  const featuredVideo =
    visibleVideos.length > 0
      ? [...visibleVideos].sort(
          (a, b) => getVideoViewCount(b) - getVideoViewCount(a)
        )[0]
      : null;

  const categoryLookup = [
    ...(vm.selectableCategories ?? []),
    ...(vm.quickCategories ?? []),
  ];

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
        typeof vm.interactions.shareTarget === "function"
      ) {
        void vm.interactions.shareTarget(numericId, fullUrl);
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

  const featuredMenuKey = featuredVideo ? `featured-${featuredVideo.id}` : null;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header
        searchValue={vm.searchKeyword}
        onSearchChange={vm.setSearchKeyword}
        rightActions={
          canUploadVideo ? (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Đăng video</span>
            </button>
          ) : null
        }
      />

      <div className="flex-1 flex">
        <Sidebar
          categories={vm.selectableCategories}
          selectedCategoryId={vm.selectedCategoryId}
          onSelectCategory={(catId) => vm.selectCategory(catId)}
        />

        {/* Center + Right Grid */}
        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-4 lg:p-6">
          {/* Center Column (8 cols) */}
          <div className="xl:col-span-8 space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Video
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Những pha xử lý đỉnh cao, câu chuyện và thế giới game đáng xem.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {vm.quickCategories.map((cat) => {
                const isActive = vm.selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id ?? "all"}
                    type="button"
                    onClick={() => vm.selectCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? "bg-[#b8f53b] text-zinc-950 font-semibold"
                        : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
                    }`}
                  >
                    {cat.id === null ? "Dành cho bạn" : cat.label}
                  </button>
                );
              })}
            </div>

            {combinedError && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300 flex items-center justify-between">
                <span>{combinedError}</span>
                <button
                  type="button"
                  onClick={vm.refresh}
                  className="px-2.5 py-1 rounded bg-red-900/70 text-white cursor-pointer"
                >
                  Thử lại
                </button>
              </div>
            )}

            {(vm.interactions.feedbackMessage || copiedNotice) && (
              <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
                {vm.interactions.feedbackMessage || copiedNotice}
              </div>
            )}

            {vm.loading ? (
              <div className="space-y-6">
                <div className="h-52 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-56 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse"
                    />
                  ))}
                </div>
              </div>
            ) : visibleVideos.length === 0 ? (
              <div className="p-10 rounded-2xl border border-zinc-800 bg-zinc-950 text-center space-y-2">
                <p className="text-sm text-zinc-300">
                  Không tìm thấy video nào.
                </p>
              </div>
            ) : (
              <>
                {/* Đang thịnh hành */}
                {featuredVideo && featuredMenuKey && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-white">
                        Đang thịnh hành
                      </h2>
                      <span className="text-[11px] text-zinc-500">
                        Xem nhiều nhất tuần này ↗
                      </span>
                    </div>

                    <VideoCard
                      video={featuredVideo}
                      variant="featured"
                      categoryLabel={getVideoCategoryName(
                        featuredVideo,
                        categoryLookup
                      )}
                      menuOpen={openMenuKey === featuredMenuKey}
                      onToggleMenu={() =>
                        setOpenMenuKey((prev) =>
                          prev === featuredMenuKey ? null : featuredMenuKey
                        )
                      }
                      onReport={() =>
                        handleOpenReport(
                          featuredVideo.id,
                          featuredVideo.numericId,
                          featuredVideo.title
                        )
                      }
                      share={buildShareProps(
                        featuredMenuKey,
                        featuredVideo.id,
                        featuredVideo.numericId
                      )}
                    />
                  </section>
                )}

                {/* Gợi ý cho bạn */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">
                      Gợi ý cho bạn
                    </h2>
                    <span className="text-[11px] text-zinc-500">Đề xuất →</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {visibleVideos.map((video, idx) => {
                      const menuKey = `item-${video.id}-${idx}`;

                      return (
                        <VideoCard
                          key={menuKey}
                          video={video}
                          variant="grid"
                          categoryLabel={getVideoCategoryName(
                            video,
                            categoryLookup
                          )}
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
                </section>
              </>
            )}

            {/* Pagination */}
            {vm.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                <span>
                  Trang {vm.page + 1} / {vm.totalPages} ({vm.totalElements}{" "}
                  video)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={vm.page <= 0}
                    onClick={() => vm.setPage((p) => Math.max(0, p - 1))}
                    className="h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Trước</span>
                  </button>
                  <button
                    type="button"
                    disabled={vm.page >= vm.totalPages - 1}
                    onClick={() => vm.setPage((p) => p + 1)}
                    className="h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Sau</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar (4 cols) */}
          <aside className="xl:col-span-4 space-y-5">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Đang phát trên LeeMed
                </h3>
                <span className="text-[11px] text-[#b8f53b]">Xem tất cả</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">shroud</p>
                    <p className="text-[11px] text-zinc-500">Counter-Strike 2</p>
                  </div>
                  <span className="text-[11px] text-zinc-400">18.2K</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">pokimane</p>
                    <p className="text-[11px] text-zinc-500">VALORANT</p>
                  </div>
                  <span className="text-[11px] text-zinc-400">9.6K</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">Luality</p>
                    <p className="text-[11px] text-zinc-500">Baldur's Gate 3</p>
                  </div>
                  <span className="text-[11px] text-zinc-400">3.1K</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Kênh đã đăng ký
              </h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">shroud</p>
                    <p className="text-[11px] text-zinc-500">
                      Đã đăng ký · Đang phát trực tiếp
                    </p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">pokimane</p>
                    <p className="text-[11px] text-zinc-500">
                      Đã đăng ký · Đang phát trực tiếp
                    </p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Tìm cộng đồng của bạn
              </h3>
              <p className="text-[11px] text-zinc-500">
                Thế giới rộng lớn, đồng đội tuyệt vời.
              </p>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">VALORANT</p>
                    <p className="text-[11px] text-zinc-500">86.2K thành viên</p>
                  </div>
                  <Plus className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">Elden Ring</p>
                    <p className="text-[11px] text-zinc-500">54.8K thành viên</p>
                  </div>
                  <Plus className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">Minecraft</p>
                    <p className="text-[11px] text-zinc-500">112K thành viên</p>
                  </div>
                  <Plus className="w-4 h-4 text-zinc-400" />
                </div>
              </div>
            </div>
          </aside>
        </main>
      </div>

      <Footer />

      <UploadVideoModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onCreated={() => {
          setUploadOpen(false);
          vm.refresh();
        }}
      />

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