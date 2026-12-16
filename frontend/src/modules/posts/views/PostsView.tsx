"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  X,
  ImagePlus,
  ChevronLeft,
  ChevronRight,
  LogIn,
} from "lucide-react";
import { ReportTargetPayload } from "@/modules/interactions/views/InteractionPanel";
import { ReportModal } from "@/modules/reports/views/ReportModal";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import {
  PostFeedTab,
  usePostFeedViewModel,
} from "../viewmodels/usePostFeedViewModel";
import { PostCard, PostCardImageClickPayload } from "./PostCard";

function buildProfilePath(
  handle?: string | null,
  accountId?: number | string | null
): string {
  const cleanHandle = handle?.replace(/^@/, "").trim();
  if (cleanHandle && !/^\d+$/.test(cleanHandle)) {
    return `/profile/@${encodeURIComponent(cleanHandle)}`;
  }
  if (accountId != null && String(accountId).trim() !== "") {
    return `/profile/${accountId}`;
  }
  return "/profile";
}

function resolveAvatarSrc(
  avatarUrl?: string | null,
  seed?: string | null
): string {
  const trimmed = avatarUrl?.trim();
  if (trimmed) return trimmed;
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-profile");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

const DEFAULT_FALLBACK_AVATAR =
  "https://api.dicebear.com/9.x/avataaars/svg?seed=Ng%C6%B0%E1%BB%9Di%20d%C3%B9ng";

export function PostsView() {
  const router = useRouter();
  const vm = usePostFeedViewModel(10);
  const [inlinePrompt, setInlinePrompt] = useState("");
  const [origin, setOrigin] = useState("");
  const [mounted, setMounted] = useState(false);
  const [reportTarget, setReportTarget] = useState<ReportTargetPayload | null>(
    null
  );
  const [lightbox, setLightbox] = useState<PostCardImageClickPayload | null>(
    null
  );

  useEffect(() => {
    setMounted(true);
    setOrigin(window.location.origin);
  }, []);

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

  const currentUsername = mounted ? vm.currentUsername?.trim() || "" : "";
  const currentUserDisplayName = mounted
    ? vm.currentUserName?.trim() || "Người dùng"
    : "Người dùng";
  const currentUserAvatarUrl = mounted
    ? resolveAvatarSrc(
        vm.currentUserAvatarUrl,
        currentUsername || currentUserDisplayName
      )
    : DEFAULT_FALLBACK_AVATAR;
  const currentUserProfileHref = mounted
    ? vm.currentUserProfileHref ??
      (vm.currentUserId != null
        ? buildProfilePath(currentUsername || null, vm.currentUserId)
        : null)
    : null;

  const combinedError = vm.errorMessage || vm.interactions.errorMessage;
  const combinedFeedback = vm.feedbackMessage || vm.interactions.feedbackMessage;

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header
        searchValue={vm.searchKeyword}
        onSearchChange={vm.setSearchKeyword}
        rightActions={
          <button
            type="button"
            onClick={() => vm.openCreateComposer("")}
            className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Đăng bài</span>
          </button>
        }
      />

      <div className="flex-1 flex">
        <Sidebar />

        {/* Center + Right Grid */}
        <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-6 p-4 lg:p-6">
          {/* Center Feed (8 cols) */}
          <div className="xl:col-span-8 space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Bài viết
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Những khoảnh khắc đáng nhớ, cập nhật mới và cuộc trò chuyện từ
                cộng đồng.
              </p>
            </div>

            {/* Quick Composer Bar */}
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-3.5 flex items-center gap-3">
              {currentUserProfileHref ? (
                <Link
                  href={currentUserProfileHref}
                  title={`Xem trang cá nhân của ${currentUserDisplayName}`}
                  className="shrink-0"
                >
                  <img
                    src={currentUserAvatarUrl}
                    alt={currentUserDisplayName}
                    className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 object-cover hover:border-[#b8f53b] transition"
                  />
                </Link>
              ) : (
                <img
                  src={currentUserAvatarUrl}
                  alt={currentUserDisplayName}
                  className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 object-cover shrink-0"
                />
              )}

              <input
                type="text"
                value={inlinePrompt}
                onChange={(e) => setInlinePrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    vm.openCreateComposer(inlinePrompt);
                    setInlinePrompt("");
                  }
                }}
                placeholder={`Hôm nay của bạn thế nào, ${currentUserDisplayName}?`}
                className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  vm.openCreateComposer(inlinePrompt);
                  setInlinePrompt("");
                }}
                className="h-8 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Bài viết mới</span>
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: "for-you", label: "Dành cho bạn" },
                    { id: "following", label: "Đang theo dõi" },
                    { id: "communities", label: "Cộng đồng của bạn" },
                    { id: "latest", label: "Mới nhất" },
                  ] as { id: PostFeedTab; label: string }[]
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

              {vm.selectedAccountId != null && (
                <button
                  type="button"
                  onClick={() => vm.filterByAccount(null)}
                  className="text-xs text-[#b8f53b] hover:underline cursor-pointer"
                >
                  Bỏ lọc người dùng #{vm.selectedAccountId}
                </button>
              )}
            </div>

            {/* Alerts */}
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
            {combinedFeedback && (
              <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
                {combinedFeedback}
              </div>
            )}

            {/* Feed List */}
            {vm.loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-44 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse"
                  />
                ))}
              </div>
            ) : vm.posts.length === 0 ? (
              <div className="p-10 rounded-2xl border border-zinc-800 bg-zinc-950 text-center space-y-3">
                <p className="text-sm text-zinc-300">Chưa có bài viết nào.</p>
                <button
                  type="button"
                  onClick={() => vm.openCreateComposer("")}
                  className="h-9 px-4 rounded-lg bg-[#b8f53b] text-zinc-950 font-semibold text-xs cursor-pointer"
                >
                  Đăng bài viết đầu tiên
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {vm.posts.map((post) => {
                  const isOwner =
                    mounted &&
                    vm.currentUserId != null &&
                    post.accountId === vm.currentUserId;
                  const shareUrl = origin
                    ? `${origin}/posts?postId=${post.id}`
                    : `/posts?postId=${post.id}`;

                  return (
                    <PostCard
                      key={post.id}
                      post={post}
                      interactions={vm.interactions}
                      shareUrl={shareUrl}
                      isOwner={isOwner}
                      onImageClick={setLightbox}
                      onEdit={vm.openEditComposer}
                      onDelete={vm.deletePost}
                      onReport={setReportTarget}
                    />
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {vm.totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                <span>
                  Trang {vm.page + 1} / {vm.totalPages} ({vm.totalElements} bài
                  viết)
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

      {/* Modal yêu cầu đăng nhập khi chưa đăng nhập mà bấm đăng bài */}
      {vm.authPromptOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Yêu cầu đăng nhập
              </h2>
              <button
                type="button"
                onClick={vm.closeAuthPrompt}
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
                onClick={vm.closeAuthPrompt}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Để sau
              </button>
              <button
                type="button"
                onClick={() => {
                  vm.closeAuthPrompt();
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

      {/* Create / Edit Post Modal (chỉ ảnh, không có video) */}
      {vm.composerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                {vm.editingPost ? "Chỉnh sửa bài viết" : "Tạo bài viết mới"}
              </h2>
              <button
                type="button"
                onClick={vm.closeComposer}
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
                value={vm.draftContent}
                onChange={(e) => vm.setDraftContent(e.target.value)}
                placeholder="Chia sẻ suy nghĩ, góc setup hoặc trận đấu của bạn..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900 p-3 text-xs text-white outline-none focus:border-[#b8f53b]"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-zinc-400">
                Đường dẫn hình ảnh (chỉ hỗ trợ ảnh, không hỗ trợ video)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={vm.newImageUrlInput}
                  onChange={(e) => vm.setNewImageUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      vm.addDraftImageUrl();
                    }
                  }}
                  placeholder="https://example.com/image.png"
                  className="flex-1 h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
                <button
                  type="button"
                  onClick={vm.addDraftImageUrl}
                  className="h-9 px-3 rounded-lg border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-xs text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  <span>Thêm</span>
                </button>
              </div>

              {vm.draftImageUrls.length > 0 && (
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {vm.draftImageUrls.map((url, idx) => (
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
                        onClick={() => vm.removeDraftImageUrl(idx)}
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
                onClick={vm.closeComposer}
                disabled={vm.submitting}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={vm.submitPost}
                disabled={vm.submitting}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs disabled:opacity-50 cursor-pointer"
              >
                {vm.submitting
                  ? "Đang lưu..."
                  : vm.editingPost
                    ? "Lưu thay đổi"
                    : "Đăng bài viết"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal báo cáo dùng chung */}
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