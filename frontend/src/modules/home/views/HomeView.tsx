"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Film,
  Flame,
  LogIn,
  MessageSquare,
  Play,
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
import { InteractionPanel } from "@/modules/interactions/views/InteractionPanel";
import {
  HomeFeedTab,
  MOCK_LIVE_CHANNELS,
  useHomeFeedViewModel,
} from "../viewmodels/useHomeFeedViewModel";

export function HomeView() {
  const router = useRouter();
  const vm = useHomeFeedViewModel();
  const [origin, setOrigin] = useState("");
  const [activeVideoId, setActiveVideoId] = useState<number | string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const showVideos =
    vm.activeTab === "for-you" ||
    vm.activeTab === "following" ||
    vm.activeTab === "videos";

  const showPosts =
    vm.activeTab === "for-you" ||
    vm.activeTab === "following" ||
    vm.activeTab === "posts";

  const showLive =
    vm.activeTab === "for-you" || vm.activeTab === "live";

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
                  Game của bạn. Cộng đồng của bạn. Những khám phá tiếp theo trên LeeMed.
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
                  Khám phá highlight, góc setup, mẹo chơi và thảo luận sôi nổi từ các cộng đồng game thủ trên LeeMed.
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

            {vm.postVM.feedbackMessage && (
              <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
                {vm.postVM.feedbackMessage}
              </div>
            )}

            {/* Section 1: Daily Drop - Videos */}
            {showVideos && (
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-[#b8f53b]" />
                    <h2 className="text-base font-bold text-white">Cập nhật hôm nay · Video</h2>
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
                ) : vm.filteredVideos.length === 0 ? (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-6 text-center text-xs text-zinc-400">
                    Chưa có video phù hợp.{" "}
                    <Link href="/videos" className="text-[#b8f53b] hover:underline">
                      Đi tới trang Video
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {vm.filteredVideos.slice(0, 4).map((video) => {
                      const isPlaying = activeVideoId === video.id;
                      const shareUrl = origin
                        ? `${origin}/videos?videoId=${video.id}`
                        : `/videos?videoId=${video.id}`;

                      return (
                        <article
                          key={video.id}
                          className="rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative aspect-video bg-zinc-900 overflow-hidden">
                              {isPlaying && video.videoUrl ? (
                                <video
                                  src={video.videoUrl}
                                  controls
                                  autoPlay
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setActiveVideoId(video.id)}
                                  className="group w-full h-full relative block text-left cursor-pointer"
                                >
                                  <img
                                    src={video.thumbnailUrl}
                                    alt={video.title}
                                    className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                                  />
                                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold tracking-wider uppercase text-[#b8f53b]">
                                    VIDEO
                                  </span>
                                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-[11px] font-medium text-white">
                                    {video.durationText}
                                  </span>
                                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/35 transition">
                                    <span className="w-11 h-11 rounded-full bg-[#b8f53b] text-zinc-950 flex items-center justify-center shadow-lg">
                                      <Play className="w-5 h-5 fill-current ml-0.5" />
                                    </span>
                                  </span>
                                </button>
                              )}
                            </div>

                            <div className="p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
                                <span className="font-medium text-zinc-300 truncate">
                                  {video.creatorName}
                                </span>
                                <span className="text-[#b8f53b] shrink-0">
                                  {video.gameCategoryName}
                                </span>
                              </div>
                              <h3 className="text-sm font-bold text-white line-clamp-1">
                                {video.title}
                              </h3>
                              <p className="text-xs text-zinc-400 line-clamp-2">
                                {video.description}
                              </p>
                              <div className="text-[11px] text-zinc-500 pt-0.5">
                                {video.viewsText} · {video.createdAtText}
                              </div>
                            </div>
                          </div>

                          {video.numericId != null && (
                            <div className="px-4 pb-3.5">
                              <InteractionPanel
                                targetId={video.numericId}
                                vm={vm.videoVM.interactions}
                                initialLikes={video.likesCount}
                                initialComments={video.commentsCount}
                                initialShares={video.sharesCount}
                                shareUrl={shareUrl}
                              />
                            </div>
                          )}
                        </article>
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
                    <h2 className="text-sm font-bold text-white">Kênh đang phát trực tiếp</h2>
                  </div>
                  <Link href="/livestreams" className="text-xs text-[#b8f53b] hover:underline">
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
                    <h2 className="text-base font-bold text-white">Bài viết từ cộng đồng</h2>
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
                        <article
                          key={post.id}
                          className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5 space-y-3.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={post.authorAvatarUrl}
                                alt={post.authorName}
                                className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 object-cover"
                              />
                              <div>
                                <p className="text-xs font-semibold text-white">
                                  {post.authorName}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  trong {post.communityLabel} · {post.createdAtText}
                                </p>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                              {post.badgeLabel === "IMAGE" ? "HÌNH ẢNH" : "BÀI VIẾT"}
                            </span>
                          </div>

                          <div
                            className={`grid gap-4 ${
                              post.imageUrls.length > 0
                                ? "grid-cols-1 md:grid-cols-12 items-start"
                                : "grid-cols-1"
                            }`}
                          >
                            <div
                              className={
                                post.imageUrls.length > 0
                                  ? "md:col-span-7"
                                  : ""
                              }
                            >
                              <p className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
                                {post.content}
                              </p>
                            </div>

                            {post.imageUrls.length > 0 && (
                              <div className="md:col-span-5 grid grid-cols-1 gap-2">
                                <img
                                  src={post.imageUrls[0]}
                                  alt={post.authorName}
                                  className="w-full max-h-52 rounded-xl object-cover border border-zinc-800/80 bg-zinc-900"
                                />
                              </div>
                            )}
                          </div>

                          <InteractionPanel
                            targetId={post.id}
                            vm={vm.postVM.interactions}
                            initialLikes={post.likesCount}
                            initialComments={post.commentsCount}
                            initialShares={0}
                            shareUrl={shareUrl}
                          />
                        </article>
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
                <h3 className="text-sm font-semibold text-white">Đang phát trên LeeMed</h3>
                <Link href="/livestreams" className="text-[11px] text-[#b8f53b] hover:underline">
                  Xem tất cả
                </Link>
              </div>
              <div className="space-y-2.5 text-xs">
                {MOCK_LIVE_CHANNELS.map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{ch.name}</p>
                      <p className="text-[11px] text-zinc-500">{ch.game}</p>
                    </div>
                    <span className="text-[11px] text-zinc-400">{ch.viewers}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-white">Kênh đã đăng ký</h3>
              <div className="space-y-2.5 text-xs">
                {MOCK_LIVE_CHANNELS.filter((c) => c.subscribed).map((ch) => (
                  <div key={ch.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-white">{ch.name}</p>
                      <p className="text-[11px] text-zinc-500">Đã theo dõi · Đang phát trực tiếp</p>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-[#b8f53b]" />
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Tìm cộng đồng của bạn</h3>
                <Users className="w-4 h-4 text-zinc-500" />
              </div>
              <p className="text-[11px] text-zinc-500">Thế giới rộng lớn, đồng đội tuyệt vời.</p>
              <div className="space-y-2.5 text-xs">
                {vm.suggestedCommunities.map((comm) => {
                  const joined = vm.joinedCommunities.has(comm.name);
                  return (
                    <div key={comm.id} className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-white">{comm.name}</p>
                        <p className="text-[11px] text-zinc-500">{comm.membersLabel}</p>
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

      {/* Auth Prompt Modal */}
      {vm.postVM.authPromptOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Yêu cầu đăng nhập</h2>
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
              <h2 className="text-base font-bold text-white">Tạo bài viết mới</h2>
              <button
                type="button"
                onClick={vm.postVM.closeComposer}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Nội dung</label>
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
    </div>
  );
}