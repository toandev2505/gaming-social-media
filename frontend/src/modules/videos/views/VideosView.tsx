"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  Film,
  MessageSquare,
  Radio,
  Gamepad2,
  Tag,
  Wallet,
  Plus,
  Search,
  Play,
  ChevronLeft,
  ChevronRight,
  Settings,
  MoreHorizontal,
} from "lucide-react";
import { canUploadVideoByRole, getStoredSession } from "@/modules/auth/models/auth.session";
import { InteractionPanel } from "@/modules/interactions/views/InteractionPanel";
import { useVideoListViewModel } from "../viewmodels/useVideoListViewModel";
import { UploadVideoModal } from "./UploadVideoModal";

export function VideosView() {
  const vm = useVideoListViewModel(9);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [canUploadVideo, setCanUploadVideo] = useState(false);

  useEffect(() => {
    const syncRole = () => {
      const { role } = getStoredSession();
      setCanUploadVideo(canUploadVideoByRole(role));
    };
    syncRole();
    window.addEventListener("storage", syncRole);
    return () => window.removeEventListener("storage", syncRole);
  }, []);

  const combinedError = vm.errorMessage || vm.interactions.errorMessage;
  const featuredVideo = vm.trendingVideo;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Top Header */}
      <header className="h-14 px-4 lg:px-6 border-b border-zinc-900 bg-[#09090b]/95 sticky top-0 z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-bold text-base text-white">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#b8f53b] text-black text-xs font-extrabold">
              L
            </span>
            <span>LeeMed</span>
          </Link>
        </div>

        {/* Search Input */}
        <div className="flex-1 max-w-md hidden sm:flex items-center relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3" />
          <input
            type="text"
            value={vm.searchKeyword}
            onChange={(e) => vm.setSearchKeyword(e.target.value)}
            placeholder="Tìm game, creator hoặc cộng đồng..."
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b]"
          />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {canUploadVideo && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Đăng video</span>
            </button>
          )}

          <Link
            href="/login"
            className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center"
          >
            Tài khoản
          </Link>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Sidebar */}
        <aside className="hidden md:flex w-56 shrink-0 flex-col justify-between border-r border-zinc-900 bg-zinc-950/60 p-3">
          <div className="space-y-6">
            <div>
              <p className="px-2.5 mb-2 text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
                KHÔNG GIAN LÀM VIỆC
              </p>
              <nav className="space-y-1 text-xs">
                <Link href="/" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900">
                  <Home className="w-4 h-4" />
                  <span>Trang chủ</span>
                </Link>
                <Link href="/videos" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-zinc-900 text-[#b8f53b] font-medium border border-zinc-800/80">
                  <Film className="w-4 h-4" />
                  <span>Video</span>
                </Link>
                <Link href="/posts" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900">
                  <MessageSquare className="w-4 h-4" />
                  <span>Bài viết</span>
                </Link>
                <Link
                  href="/livestreams"
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900"
                >
                  <Radio className="w-4 h-4" />
                  <span>Livestream</span>
                </Link>
                <span className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-500">
                  <Gamepad2 className="w-4 h-4" />
                  <span>Danh mục game</span>
                </span>
                <span className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-500">
                  <Tag className="w-4 h-4" />
                  <span>Sản phẩm Affiliate</span>
                </span>
                <span className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-500">
                  <Wallet className="w-4 h-4" />
                  <span>Ví / Tài chính</span>
                </span>
              </nav>
            </div>

            <div>
              <p className="px-2.5 mb-2 text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
                CỘNG ĐỒNG CỦA BẠN
              </p>
              <div className="space-y-1 text-xs">
                {vm.selectableCategories.map((cat) => {
                  const active = vm.selectedCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => vm.selectCategory(active ? null : cat.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                        active
                          ? "bg-zinc-900 text-[#b8f53b] font-medium"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                      }`}
                    >
                      <span className="truncate">{cat.label}</span>
                      <span className="text-[10px] text-zinc-500">#{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <Link
            href="/settings/profile"
            className="pt-4 border-t border-zinc-900 text-xs text-zinc-400 hover:text-white flex items-center gap-2 px-2.5"
          >
            <Settings className="w-4 h-4" />
            <span>Cài đặt & trợ giúp</span>
          </Link>
        </aside>

        {/* Center + Right Grid */}
        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-4 lg:p-6">
          {/* Center Column (8 cols) */}
          <div className="xl:col-span-8 space-y-6">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Video</h1>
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

            {vm.interactions.feedbackMessage && (
              <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
                {vm.interactions.feedbackMessage}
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
            ) : vm.feedVideos.length === 0 ? (
              <div className="p-10 rounded-2xl border border-zinc-800 bg-zinc-950 text-center space-y-2">
                <p className="text-sm text-zinc-300">Không tìm thấy video nào.</p>
              </div>
            ) : (
              <>
                {/* Đang thịnh hành (lấy video đầu tiên) */}
                {featuredVideo && (
                  <section className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-white">Đang thịnh hành</h2>
                      <span className="text-[11px] text-zinc-500">
                        Xem nhiều nhất tuần này ↗
                      </span>
                    </div>

                    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden grid grid-cols-1 md:grid-cols-12">
                      <Link
                        href={`/videos/${featuredVideo.id}`}
                        className="group relative md:col-span-6 aspect-video md:aspect-auto min-h-[210px] bg-zinc-900 overflow-hidden block"
                      >
                        <img
                          src={featuredVideo.thumbnailUrl}
                          alt={featuredVideo.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                        <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-[10px] font-medium text-white">
                          {featuredVideo.durationText}
                        </span>
                        <span className="w-10 h-10 rounded-full bg-zinc-950/75 border border-zinc-700/80 flex items-center justify-center text-white absolute inset-0 m-auto">
                          <Play className="w-4 h-4 fill-white" />
                        </span>
                      </Link>

                      <div className="md:col-span-6 p-5 flex flex-col justify-between gap-4">
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-block px-2 py-0.5 rounded bg-[#b8f53b]/15 text-[#b8f53b] text-[10px] font-semibold uppercase tracking-wider">
                              #1 THỊNH HÀNH · {featuredVideo.gameCategoryName}
                            </span>
                            <span className="text-[11px] text-zinc-500">
                              {featuredVideo.createdAtText}
                            </span>
                          </div>

                          <Link
                            href={`/videos/${featuredVideo.id}`}
                            className="block text-lg font-bold text-white hover:text-[#b8f53b] leading-snug transition"
                          >
                            {featuredVideo.title}
                          </Link>

                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                            {featuredVideo.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-400 pt-0.5">
                            <span className="font-medium text-zinc-200">
                              {featuredVideo.creatorName}
                            </span>
                            <span>·</span>
                            <span>{featuredVideo.viewsText}</span>
                            <span>·</span>
                            <span>{featuredVideo.durationText}</span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-3">
                            <Link
                              href={`/videos/${featuredVideo.id}`}
                              className="h-8 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition"
                            >
                              <Play className="w-3.5 h-3.5 fill-zinc-950" />
                              <span>Xem video</span>
                            </Link>
                            <Link
                              href={`/videos/${featuredVideo.id}`}
                              className="text-[11px] text-zinc-400 hover:text-white transition"
                            >
                              Mở trang xem chi tiết →
                            </Link>
                          </div>

                          {featuredVideo.numericId != null && (
                            <InteractionPanel
                              targetId={featuredVideo.numericId}
                              vm={vm.interactions}
                              initialLikes={featuredVideo.likesCount}
                              initialComments={featuredVideo.commentsCount}
                              initialShares={featuredVideo.sharesCount}
                              shareUrl={
                                typeof window !== "undefined"
                                  ? `${window.location.origin}/videos/${featuredVideo.id}`
                                  : undefined
                              }
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Gợi ý cho bạn */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white">Gợi ý cho bạn</h2>
                    <span className="text-[11px] text-zinc-500">Đề xuất →</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {vm.feedVideos.map((video) => {
                      const shareUrl =
                        typeof window !== "undefined"
                          ? `${window.location.origin}/videos/${video.id}`
                          : undefined;

                      return (
                        <article
                          key={video.id}
                          className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-3.5 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2.5">
                            <Link
                              href={`/videos/${video.id}`}
                              className="group relative block aspect-video w-full rounded-xl overflow-hidden bg-zinc-900"
                            >
                              <img
                                src={video.thumbnailUrl}
                                alt={video.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                              />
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
                              <div className="flex items-center justify-between gap-1 text-[10px] text-zinc-400">
                                <span className="truncate">
                                  {video.creatorName} · {video.gameCategoryName}
                                </span>
                                <MoreHorizontal className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              </div>
                              <p className="text-[10px] text-zinc-500">
                                {video.viewsText} · {video.createdAtText}
                              </p>
                            </div>
                          </div>

                          {video.numericId != null && (
                            <InteractionPanel
                              targetId={video.numericId}
                              vm={vm.interactions}
                              initialLikes={video.likesCount}
                              initialComments={video.commentsCount}
                              initialShares={video.sharesCount}
                              shareUrl={shareUrl}
                            />
                          )}
                        </article>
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
                  Trang {vm.page + 1} / {vm.totalPages} ({vm.totalElements} video)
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
                <h3 className="text-sm font-semibold text-white">Đang phát trên LeeMed</h3>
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
              <h3 className="text-sm font-semibold text-white">Kênh đã đăng ký</h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">shroud</p>
                    <p className="text-[11px] text-zinc-500">Đã đăng ký · Đang phát trực tiếp</p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">pokimane</p>
                    <p className="text-[11px] text-zinc-500">Đã đăng ký · Đang phát trực tiếp</p>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">Tìm cộng đồng của bạn</h3>
              <p className="text-[11px] text-zinc-500">Thế giới rộng lớn, đồng đội tuyệt vời.</p>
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

      <UploadVideoModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onCreated={() => {
          setUploadOpen(false);
          vm.refresh();
        }}
      />
    </div>
  );
}