"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Gamepad2,
  Link2,
  UserPlus,
  Check,
  Share2,
  Radio,
  Settings,
  CircleDot,
  Flag,
  Ban,
  ArrowLeft,
  Copy,
  X,
  Eye,
  BadgeCheck,
  Video,
  FileText,
  ShoppingBag,
  Info,
  RefreshCw,
} from "lucide-react";
import { ReportModal } from "@/modules/reports/views/ReportModal";
import {
  CreatorContentTab,
  useProfileCreatorContent,
} from "@/modules/profile/viewmodels/useProfileCreatorContent";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";

export interface PublicProfileData {
  id?: number | string;
  accountId?: number | string;
  username: string;
  displayName?: string;
  role?: string;
  status?: string;
  accountStatus?: string;
  isBanned?: boolean;
  banned?: boolean;
  isActive?: boolean;
  avatarUrl?: string;
  bannerUrl?: string;
  bio?: string;
  socialLinks?: string;
  country?: string;
  language?: string;
  timezone?: string;
  favoriteGames?: { id: number | string | null | undefined; name: string }[];
  showFollowingList?: boolean;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
  followersCount?: number;
  followingCount?: number;
  videosCount?: number;
  livestreamsCount?: number;
  followingCreators?: { username: string; displayName?: string; avatarUrl?: string }[];
  isOwnProfile?: boolean;
}

interface PublicProfileViewProps {
  username: string;
  profile?: PublicProfileData | null;
  loading?: boolean;
  errorMessage?: string | null;
  isFollowing?: boolean;
  followSubmitting?: boolean;
  followError?: string | null;
  onToggleFollow?: () => void;
}

const DEACTIVATED_STATUSES = new Set([
  "BANNED",
  "BAN",
  "SUSPENDED",
  "DISABLED",
  "LOCKED",
  "DEACTIVATED",
  "INACTIVE",
  "DELETED",
]);

const DEFAULT_CREATOR_BANNER =
  "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1400&q=80";

function isAccountDeactivated(
  profile?: PublicProfileData | null,
  errorMessage?: string | null
): boolean {
  if (errorMessage) {
    const normalizedErr = errorMessage.toLowerCase();
    if (
      normalizedErr.includes("banned") ||
      normalizedErr.includes("suspended") ||
      normalizedErr.includes("ngừng hoạt động") ||
      normalizedErr.includes("bị khóa")
    ) {
      return true;
    }
  }

  if (!profile) return false;
  if (profile.isBanned === true || profile.banned === true) return true;
  if (profile.isActive === false) return true;

  const rawStatus = (profile.status || profile.accountStatus || "")
    .trim()
    .toUpperCase();
  return rawStatus ? DEACTIVATED_STATUSES.has(rawStatus) : false;
}

function parseSocialLinks(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function resolveNumericId(value?: number | string | null): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return value;
  }
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value.trim());
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return null;
}

function fallbackIdFromHandle(handle: string): number {
  let hash = 0;
  for (let i = 0; i < handle.length; i += 1) {
    hash = (hash * 31 + handle.charCodeAt(i)) % 1_000_000_007;
  }
  return hash > 0 ? hash : 1;
}

function buildProfileHandlePath(handle?: string | null): string {
  const cleanHandle = (handle ?? "").replace(/^@/, "").trim();
  return cleanHandle
    ? `/profile/@${encodeURIComponent(cleanHandle)}`
    : "/profile";
}

export function PublicProfileView({
  username,
  profile,
  loading = false,
  errorMessage = null,
  isFollowing,
  followSubmitting = false,
  followError = null,
  onToggleFollow,
}: PublicProfileViewProps) {
  const [fallbackFollowing, setFallbackFollowing] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [creatorTab, setCreatorTab] = useState<CreatorContentTab>("videos");
  const [visitorMode, setVisitorMode] = useState(false);
  const shareContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof isFollowing === "boolean") {
      setFallbackFollowing(isFollowing);
    }
  }, [isFollowing]);

  useEffect(() => {
    setVisitorMode(false);
    setCreatorTab("videos");
  }, [username]);

  useEffect(() => {
    if (!shareOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        shareContainerRef.current &&
        !shareContainerRef.current.contains(event.target as Node)
      ) {
        setShareOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShareOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [shareOpen]);

  const activeFollowing =
    typeof isFollowing === "boolean" ? isFollowing : fallbackFollowing;

  const displayName = profile?.displayName || profile?.username || username;
  const handle =
    (profile?.username || username).replace(/^@/, "").trim() || username;
  const role = (profile?.role || "VIEWER").toUpperCase();
  const isCreatorAccount = role === "CREATOR" || role === "ADMIN";
  const showCreatorLayout =
    isCreatorAccount && !(profile?.isOwnProfile && visitorMode);
  const isOwnEffective = Boolean(profile?.isOwnProfile) && !visitorMode;

  const avatarSrc =
    profile?.avatarUrl ||
    `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(handle)}`;
  const bannerSrc = profile?.bannerUrl?.trim() || DEFAULT_CREATOR_BANNER;
  const links = parseSocialLinks(profile?.socialLinks);
  const favoriteGames = profile?.favoriteGames ?? [];
  const showOnline = Boolean(profile?.showOnlineStatus);
  const showFollowing = profile?.showFollowingList !== false;

  const deactivated = isAccountDeactivated(profile, errorMessage);
  const canFollow = !isOwnEffective && !deactivated;
  const explicitAccountId =
    resolveNumericId(profile?.accountId) ?? resolveNumericId(profile?.id);
  const resolvedAccountId = explicitAccountId ?? fallbackIdFromHandle(handle);
  const canReport = !isOwnEffective && !deactivated;

  const creatorContent = useProfileCreatorContent({
    enabled: showCreatorLayout && !loading && !deactivated && !errorMessage,
    tab: creatorTab,
    accountId: explicitAccountId,
    handle,
    visitorMode: Boolean(visitorMode || !profile?.isOwnProfile),
  });

  const handleFollowClick = () => {
    if (!canFollow) return;
    if (onToggleFollow) {
      onToggleFollow();
      return;
    }
    setFallbackFollowing((prev) => !prev);
  };

  const resolveShareUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return `https://leemed.com/profile/@${handle}`;
  };

  const handleToggleShare = () => {
    setShareUrl(resolveShareUrl());
    setCopiedLink(false);
    setShareOpen((prev) => !prev);
  };

  const handleCopyShareUrl = async () => {
    const targetUrl = shareUrl || resolveShareUrl();
    if (!targetUrl || typeof navigator?.clipboard === "undefined") return;
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
        <Header />
        <div className="flex-1 flex">
          <Sidebar />
          <main className="flex-1 p-6 lg:p-8">
            <div className="mx-auto max-w-6xl animate-pulse space-y-6">
              <div className="h-44 rounded-2xl bg-[#161916]" />
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="h-80 rounded-2xl bg-[#161916] lg:col-span-8" />
                <div className="h-80 rounded-2xl bg-[#161916] lg:col-span-4" />
              </div>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  if (deactivated) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
        <Header />
        <div className="flex-1 flex">
          <Sidebar />
          <main className="flex-1 px-4 py-10 sm:px-6 lg:px-8 flex items-center justify-center">
            <div className="mx-auto w-full max-w-lg rounded-2xl border border-[#2a2424] bg-[#141714] p-8 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-400">
                <Ban className="h-6 w-6" />
              </div>

              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-white">
                  Trang cá nhân đã ngừng hoạt động
                </h1>
                <p className="text-xs text-[#8d9689]">@{handle}</p>
              </div>

              <p className="text-sm leading-relaxed text-[#b5bdb2]">
                Tài khoản này đã bị khóa hoặc ngừng hoạt động trên LeeMed nên
                không thể hiển thị hồ sơ và nội dung liên quan.
              </p>

              <div className="pt-2 flex items-center justify-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c7f44a] px-4 py-2 text-xs font-bold text-[#101210] hover:bg-[#d4fa66] transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Về trang chủ</span>
                </Link>
              </div>
            </div>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
        <Header />
        <div className="flex-1 flex">
          <Sidebar />
          <main className="flex-1 p-6 lg:p-8">
            <div className="mx-auto max-w-4xl rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300">
              {errorMessage}
            </div>
          </main>
        </div>
        <Footer />
      </div>
    );
  }

  const renderActionButtons = () => (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap items-center gap-2.5">
        {profile?.isOwnProfile && isCreatorAccount && (
          <button
            type="button"
            onClick={() => setVisitorMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              visitorMode
                ? "border-[#c7f44a]/50 bg-[#1e2616] text-[#c7f44a]"
                : "border-[#2b312a] bg-[#1c201b] text-white hover:bg-[#242923]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{visitorMode ? "Đang xem như khách" : "Xem như khách"}</span>
          </button>
        )}

        {isOwnEffective && (
          <Link
            href="/profile/settings"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b312a] bg-[#1c201b] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#242923]"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Chỉnh sửa hồ sơ</span>
          </Link>
        )}

        {isCreatorAccount && (
          <Link
            href="/livestreams"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#3a4a24] bg-[#1e2616] px-3.5 py-2 text-xs font-semibold text-[#c7f44a] hover:bg-[#26311c]"
          >
            <Radio className="h-3.5 w-3.5" />
            <span>Phát trực tiếp</span>
          </Link>
        )}

        {canFollow && (
          <button
            type="button"
            disabled={followSubmitting}
            onClick={handleFollowClick}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-60 cursor-pointer ${
              activeFollowing
                ? "border border-[#3a4a24] bg-[#202916] text-[#c7f44a]"
                : "bg-[#c7f44a] text-[#101210] hover:bg-[#d4fa66]"
            }`}
          >
            {activeFollowing ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>
                  {followSubmitting ? "Đang cập nhật..." : "Đang theo dõi"}
                </span>
              </>
            ) : (
              <>
                <UserPlus className="h-3.5 w-3.5" />
                <span>{followSubmitting ? "Đang theo dõi..." : "Theo dõi"}</span>
              </>
            )}
          </button>
        )}

        <div ref={shareContainerRef} className="relative">
          <button
            type="button"
            onClick={handleToggleShare}
            aria-expanded={shareOpen}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b312a] bg-[#1c201b] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#242923] cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Chia sẻ</span>
          </button>

          {shareOpen && (
            <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[#2b312a] bg-[#141714] p-3.5 shadow-2xl z-30 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white">
                  Chia sẻ trang cá nhân
                </span>
                <button
                  type="button"
                  onClick={() => setShareOpen(false)}
                  aria-label="Đóng"
                  className="rounded-lg p-1 text-[#8d9689] hover:bg-[#1e231d] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="h-9 flex-1 min-w-0 rounded-xl border border-[#262c25] bg-[#0c0e0c] px-3 text-xs text-[#c6cdc3] outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-[#c7f44a] px-3 text-xs font-bold text-[#101210] hover:bg-[#d4fa66] transition cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {canReport && (
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            title="Báo cáo tài khoản"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2b312a] bg-[#1c201b] px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-red-500/40 hover:text-red-400 transition cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Báo cáo</span>
          </button>
        )}
      </div>

      {canFollow && followError && (
        <p className="text-xs text-red-400">{followError}</p>
      )}
    </div>
  );

  const renderSocialLinksCard = () => (
    <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
      <h3 className="text-base font-semibold text-white">
        Liên kết mạng xã hội
      </h3>
      {links.length > 0 ? (
        <ul className="mt-4 space-y-2.5 text-xs">
          {links.map((url, index) => (
            <li key={`${url}-${index}`}>
              <a
                href={url.startsWith("http") ? url : `https://${url}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-xl border border-[#242923] bg-[#0f110f] px-3 py-2.5 text-[#c7f44a] hover:border-[#3a4a24] break-all"
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" />
                <span>{url}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-[#7c8479]">
          Chưa chia sẻ liên kết mạng xã hội nào.
        </p>
      )}
    </div>
  );

  const renderFavoriteGamesCard = () => (
    <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
      <div className="flex items-center gap-2">
        <Gamepad2 className="h-4 w-4 text-[#c7f44a]" />
        <h2 className="text-lg font-semibold text-white">Tựa game yêu thích</h2>
      </div>

      {favoriteGames.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {favoriteGames.map((game, index) => (
            <span
              key={
                game.id != null
                  ? `${game.id}-${index}`
                  : `game-${game.name}-${index}`
              }
              className="inline-flex items-center rounded-lg border border-[#3a4a24] bg-[#1e2616] px-3 py-1.5 text-xs font-medium text-[#c7f44a]"
            >
              {game.name}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs text-[#7c8479]">
          Chưa có tựa game yêu thích nào được thêm.
        </p>
      )}
    </section>
  );

  const renderFollowingCard = () =>
    showFollowing ? (
      <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
        <h2 className="text-lg font-semibold text-white">Đang theo dõi</h2>

        {profile?.followingCreators && profile.followingCreators.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {profile.followingCreators.map((creator, index) => {
              const cleanCreatorHandle = creator.username
                .replace(/^@/, "")
                .trim();
              return (
                <Link
                  key={`${creator.username}-${index}`}
                  href={buildProfileHandlePath(cleanCreatorHandle)}
                  className="flex items-center gap-3 rounded-xl border border-[#242923] bg-[#0f110f] p-3 hover:border-[#3a4a24] transition"
                >
                  <img
                    src={
                      creator.avatarUrl ||
                      `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(
                        cleanCreatorHandle || creator.username
                      )}`
                    }
                    alt={creator.displayName || cleanCreatorHandle}
                    className="h-10 w-10 rounded-full border border-[#2b312a] object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {creator.displayName || cleanCreatorHandle}
                    </p>
                    <p className="truncate text-[11px] text-[#7c8479]">
                      @{cleanCreatorHandle}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#7c8479]">
            Danh sách đang theo dõi được hiển thị công khai trên trang này.
          </p>
        )}
      </section>
    ) : null;

  const renderCreatorTabContent = () => {
    if (creatorTab === "about") {
      return (
        <>
          <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
            <h2 className="text-lg font-semibold text-white">Giới thiệu</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#c6cdc3] whitespace-pre-line">
              {profile?.bio || "Người dùng này chưa thêm phần giới thiệu."}
            </p>
          </section>
          {renderFavoriteGamesCard()}
          {renderFollowingCard()}
        </>
      );
    }

    const titleMap: Record<
      Exclude<CreatorContentTab, "about">,
      string
    > = {
      videos: "Video mới nhất",
      livestreams: "Buổi phát trực tiếp",
      posts: "Bài viết cộng đồng",
      affiliate: "Sản phẩm liên kết",
    };

    return (
      <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">
            {titleMap[creatorTab]}
          </h2>
          {creatorTab !== "affiliate" && (
            <button
              type="button"
              onClick={() => void creatorContent.reload()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2b312a] bg-[#0f110f] px-3 py-1.5 text-xs text-[#b5bdb2] hover:text-white cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Làm mới</span>
            </button>
          )}
        </div>

        {creatorTab === "affiliate" ? (
          <p className="text-xs text-[#8d9689]">
            Chưa có sản phẩm liên kết nào được gắn trên trang của @{handle}.
          </p>
        ) : creatorContent.loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-pulse">
            <div className="h-44 rounded-xl bg-[#1c201b]" />
            <div className="h-44 rounded-xl bg-[#1c201b]" />
          </div>
        ) : creatorContent.error ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-300 flex items-center justify-between gap-3">
            <span>{creatorContent.error}</span>
            <button
              type="button"
              onClick={() => void creatorContent.reload()}
              className="rounded-lg border border-red-400/40 px-3 py-1 text-red-200 cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : creatorContent.items.length === 0 ? (
          <p className="text-xs text-[#8d9689]">
            Chưa có nội dung nào trong mục này.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {creatorContent.items.map((item) => {
              const cardBody = (
                <article className="overflow-hidden rounded-xl border border-[#242923] bg-[#0f110f] hover:border-[#3a4a24] transition">
                  {item.thumbnailUrl && (
                    <div className="aspect-video w-full bg-[#161916] overflow-hidden">
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-white line-clamp-1">
                        {item.title}
                      </p>
                      {item.status && !visitorMode && (
                        <span className="shrink-0 rounded bg-[#1d221c] px-1.5 py-0.5 text-[10px] text-[#b5bdb2]">
                          {item.status}
                        </span>
                      )}
                    </div>
                    {item.subtitle && (
                      <p className="text-[11px] text-[#8d9689] line-clamp-1">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                </article>
              );

              return item.href ? (
                <Link key={item.id} href={item.href}>
                  {cardBody}
                </Link>
              ) : (
                <div key={item.id}>{cardBody}</div>
              );
            })}
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl space-y-6">
            {showCreatorLayout ? (
              <>
                <section className="overflow-hidden rounded-2xl border border-[#1f241e] bg-[#141714]">
                  <div className="relative h-52 sm:h-60 w-full bg-[#1a1f19]">
                    <img
                      src={bannerSrc}
                      alt={displayName}
                      onError={(e) => {
                        const el = e.currentTarget;
                        if (el.dataset.fallbackApplied) return;
                        el.dataset.fallbackApplied = "true";
                        el.src = DEFAULT_CREATOR_BANNER;
                      }}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141714] via-black/35 to-transparent" />
                  </div>

                  <div className="relative z-10 -mt-10 px-6 pb-6">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div className="flex flex-wrap items-end gap-4">
                        <div className="relative">
                          <img
                            src={avatarSrc}
                            alt={displayName}
                            className="h-24 w-24 rounded-2xl border-2 border-[#141714] bg-[#1d211c] object-cover"
                          />
                          {showOnline && (
                            <span
                              title={
                                profile?.isOnline === false
                                  ? "Tạm vắng"
                                  : "Đang trực tuyến"
                              }
                              className="absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-[#141714] bg-[#c7f44a]"
                            />
                          )}
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold tracking-tight text-white">
                              {displayName}
                            </h1>
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#3a4a24] bg-[#1e2616] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#c7f44a]">
                              <BadgeCheck className="h-3.5 w-3.5" />
                              {role}
                            </span>
                          </div>
                          <p className="text-xs text-[#8d9689]">
                            @{handle} · leemed.com/@{handle}
                          </p>
                          <p className="max-w-2xl text-xs leading-relaxed text-[#c6cdc3]">
                            {profile?.bio || "Nhà sáng tạo nội dung trên LeeMed."}
                          </p>
                        </div>
                      </div>

                      {renderActionButtons()}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-[#1f241e] pt-4 text-xs text-[#b5bdb2]">
                      <span>
                        <strong className="text-sm font-bold text-white">
                          {(profile?.followersCount ?? 0).toLocaleString("vi-VN")}
                        </strong>{" "}
                        Người theo dõi
                      </span>
                      {showFollowing && (
                        <span>
                          <strong className="text-sm font-bold text-white">
                            {(profile?.followingCount ?? 0).toLocaleString(
                              "vi-VN"
                            )}
                          </strong>{" "}
                          Đang theo dõi
                        </span>
                      )}
                      {profile?.videosCount !== undefined && (
                        <span>
                          <strong className="text-sm font-bold text-white">
                            {profile.videosCount.toLocaleString("vi-VN")}
                          </strong>{" "}
                          Video
                        </span>
                      )}
                      {profile?.livestreamsCount !== undefined && (
                        <span>
                          <strong className="text-sm font-bold text-white">
                            {profile.livestreamsCount.toLocaleString("vi-VN")}
                          </strong>{" "}
                          Buổi phát
                        </span>
                      )}
                    </div>
                  </div>
                </section>

                <div className="flex flex-wrap items-center gap-6 border-b border-[#1f241e] text-xs font-medium">
                  {(
                    [
                      { id: "videos", label: "Video", icon: Video },
                      { id: "livestreams", label: "Phát trực tiếp", icon: Radio },
                      { id: "posts", label: "Bài viết", icon: FileText },
                      {
                        id: "affiliate",
                        label: "Sản phẩm liên kết",
                        icon: ShoppingBag,
                      },
                      { id: "about", label: "Giới thiệu", icon: Info },
                    ] as {
                      id: CreatorContentTab;
                      label: string;
                      icon: typeof Video;
                    }[]
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const active = creatorTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCreatorTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 border-b-2 pb-3 transition cursor-pointer ${
                          active
                            ? "border-[#c7f44a] text-[#c7f44a]"
                            : "border-transparent text-[#8d9689] hover:text-white"
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-8">
                    {renderCreatorTabContent()}
                  </div>

                  <aside className="space-y-6 lg:col-span-4">
                    {renderSocialLinksCard()}
                    {creatorTab !== "about" && renderFavoriteGamesCard()}
                  </aside>
                </div>
              </>
            ) : (
              <>
                <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="relative">
                        <img
                          src={avatarSrc}
                          alt={displayName}
                          className="h-20 w-20 rounded-full border border-[#2b312a] bg-[#1d211c] object-cover"
                        />
                        {showOnline && (
                          <span
                            title={
                              profile?.isOnline
                                ? "Đang trực tuyến"
                                : "Hoạt động trên LeeMed"
                            }
                            className="absolute bottom-0.5 right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#141714] bg-[#c7f44a]"
                          />
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h1 className="text-2xl font-bold tracking-tight text-white">
                            {displayName}
                          </h1>
                          <span className="rounded-md border border-[#262b25] bg-[#171a17] px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-[#c7f44a] uppercase">
                            {role}
                          </span>
                          {showOnline && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#2b312a] bg-[#191e18] px-2 py-0.5 text-[11px] text-[#c7f44a]">
                              <CircleDot className="h-3 w-3" />
                              {profile?.isOnline === false
                                ? "Tạm vắng"
                                : "Trực tuyến"}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-[#8d9689]">
                          @{handle} · leemed.com/@{handle}
                        </p>

                        {(profile?.followersCount !== undefined ||
                          profile?.followingCount !== undefined) && (
                          <div className="mt-2.5 flex items-center gap-4 text-xs text-[#b5bdb2]">
                            {profile?.followersCount !== undefined && (
                              <span>
                                <strong className="font-semibold text-white">
                                  {profile.followersCount}
                                </strong>{" "}
                                Người theo dõi
                              </span>
                            )}
                            {profile?.followingCount !== undefined &&
                              showFollowing && (
                                <span>
                                  <strong className="font-semibold text-white">
                                    {profile.followingCount}
                                  </strong>{" "}
                                  Đang theo dõi
                                </span>
                              )}
                          </div>
                        )}
                      </div>
                    </div>

                    {renderActionButtons()}
                  </div>
                </section>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-6 lg:col-span-8">
                    <section className="rounded-2xl border border-[#1f241e] bg-[#141714] p-6">
                      <h2 className="text-lg font-semibold text-white">
                        Giới thiệu
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-[#c6cdc3] whitespace-pre-line">
                        {profile?.bio ||
                          "Người dùng này chưa thêm phần giới thiệu."}
                      </p>
                    </section>

                    {renderFavoriteGamesCard()}
                    {renderFollowingCard()}
                  </div>

                  <aside className="space-y-6 lg:col-span-4">
                    {renderSocialLinksCard()}
                  </aside>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      <Footer />

      {reportOpen && (
        <ReportModal
          open={reportOpen}
          targetId={resolvedAccountId}
          targetType="ACCOUNT"
          targetTitle={`${displayName} (@${handle})`}
          onClose={() => setReportOpen(false)}
        />
      )}
    </div>
  );
}