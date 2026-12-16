"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Gamepad2,
  Loader2,
  LogOut,
  Search,
  User,
  Video,
  X,
} from "lucide-react";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { profileService } from "@/modules/profile/models/profile.service";
import {
  GlobalSearchResponse,
  SearchResultItem,
  SearchType,
  searchService,
} from "@/modules/search/models/search.service";

interface HeaderProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  rightActions?: ReactNode;
}

interface HeaderProfileState {
  accountId?: number;
  username: string;
  displayName: string;
  avatarUrl: string;
}

const SEARCH_TABS: Array<{ type: SearchType; label: string }> = [
  { type: "ALL", label: "Tất cả" },
  { type: "VIDEO", label: "Video" },
  { type: "POST", label: "Bài viết" },
  { type: "PROFILE", label: "Hồ sơ" },
  { type: "CATEGORY", label: "Danh mục" },
];

const EMPTY_SEARCH_DATA: GlobalSearchResponse = {
  query: "",
  videos: [],
  categories: [],
  posts: [],
  profiles: [],
};

function resolveAvatarUrl(url?: string | null, seed?: string | null): string {
  const trimmed = url?.trim();
  if (trimmed) return trimmed;
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-user");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
}

function extractProfileUsername(item: SearchResultItem): string | null {
  const record = item as SearchResultItem & { username?: string | null };
  if (typeof record.username === "string" && record.username.trim()) {
    return record.username.trim().replace(/^@/, "");
  }

  for (const field of [item.subtitle, item.title]) {
    if (!field) continue;
    const match = field.trim().match(/(?:^|\s)@([a-zA-Z0-9._-]+)/);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

function getSearchItemHref(item: SearchResultItem): string {
  switch (item.type) {
    case "VIDEO":
      return `/videos/${item.id}`;
    case "POST":
      return `/posts/${item.id}`;
    case "PROFILE": {
      const username = extractProfileUsername(item);
      if (username) {
        return `/profile/@${encodeURIComponent(username)}`;
      }
      return `/profile/${item.accountId ?? item.id}`;
    }
    case "CATEGORY":
      return `/videos?categoryId=${item.id}`;
  }
}

function clearAuthSession() {
  if (typeof window === "undefined") return;

  const sessionKeys = [
    "leemed_user",
    "leemed_access_token",
    "leemed_refresh_token",
    "access_token",
    "token",
    "user",
  ];

  for (const key of sessionKeys) {
    try {
      sessionStorage.removeItem(key);
    } catch {
      // Bỏ qua nếu bị chặn
    }
    try {
      localStorage.removeItem(key);
    } catch {
      // Bỏ qua nếu bị chặn
    }
  }
}

export function Header({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Tìm video, bài viết, creator hoặc danh mục game...",
  rightActions,
}: HeaderProps) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<HeaderProfileState | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Global search state
  const [internalQuery, setInternalQuery] = useState(searchValue ?? "");
  const [activeType, setActiveType] = useState<SearchType>("ALL");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchData, setSearchData] =
    useState<GlobalSearchResponse>(EMPTY_SEARCH_DATA);

  const effectiveQuery =
    searchValue !== undefined ? searchValue : internalQuery;

  const handleQueryInput = (nextValue: string) => {
    if (searchValue === undefined) {
      setInternalQuery(nextValue);
    }
    onSearchChange?.(nextValue);
    setSearchOpen(true);
  };

  useEffect(() => {
    const session = getStoredSession();
    const sessionUser = session.user as
      | {
          accountId?: number;
          id?: number;
          username?: string | null;
          avatarUrl?: string | null;
        }
      | null;

    if (!session.token) {
      setIsAuthenticated(false);
      setProfile(null);
      setMenuOpen(false);
      return;
    }

    setIsAuthenticated(true);

    const fallbackId = sessionUser?.accountId ?? sessionUser?.id;
    const fallbackUsername =
      sessionUser?.username?.trim().replace(/^@/, "") || "";

    setProfile({
      accountId: fallbackId != null ? Number(fallbackId) : undefined,
      username: fallbackUsername,
      displayName: fallbackUsername || "Tài khoản",
      avatarUrl: resolveAvatarUrl(
        sessionUser?.avatarUrl,
        fallbackUsername || String(fallbackId ?? "leemed-user")
      ),
    });

    let cancelled = false;

    profileService
      .getMyProfile()
      .then((res) => {
        if (cancelled) return;
        const wrapper = res as { data?: unknown; result?: unknown } | null;
        const raw = (wrapper?.data ?? wrapper?.result ?? res) as {
          accountId?: number | string;
          id?: number | string;
          username?: string | null;
          displayName?: string | null;
          fullName?: string | null;
          avatarUrl?: string | null;
          avatar?: string | null;
        } | null;

        const resolvedId =
          raw?.accountId != null
            ? Number(raw.accountId)
            : raw?.id != null
              ? Number(raw.id)
              : fallbackId != null
                ? Number(fallbackId)
                : undefined;

        const resolvedUsername = (
          raw?.username?.trim() ||
          fallbackUsername
        ).replace(/^@/, "");

        const resolvedName =
          raw?.displayName?.trim() ||
          raw?.fullName?.trim() ||
          resolvedUsername ||
          "Tài khoản";

        setProfile({
          accountId: resolvedId,
          username: resolvedUsername,
          displayName: resolvedName,
          avatarUrl: resolveAvatarUrl(
            raw?.avatarUrl ?? raw?.avatar ?? sessionUser?.avatarUrl,
            resolvedUsername || String(resolvedId ?? "leemed-user")
          ),
        });
      })
      .catch(() => {
        // Giữ nguyên dữ liệu fallback từ session nếu /me lỗi
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Debounce gọi API /api/v1/search
  useEffect(() => {
    const trimmed = effectiveQuery.trim();
    if (!trimmed) {
      setSearchData(EMPTY_SEARCH_DATA);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearchLoading(true);
      setSearchError(null);
      try {
        const result = await searchService.search(
          trimmed,
          activeType,
          0,
          6,
          controller.signal
        );
        if (!controller.signal.aborted) {
          setSearchData(result);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setSearchError("Không thể tải kết quả tìm kiếm.");
          console.error(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [effectiveQuery, activeType]);

  // Đóng dropdown account & search khi click ra ngoài hoặc nhấn Esc
  useEffect(() => {
    if (!menuOpen && !searchOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(target)) {
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, searchOpen]);

  const profileHref = profile?.username
    ? `/profile/@${encodeURIComponent(profile.username)}`
    : profile?.accountId != null
      ? `/profile/${profile.accountId}`
      : "/settings/profile";

  const handleLabel = profile?.username
    ? `@${profile.username}`
    : profile?.accountId != null
      ? `@user_${profile.accountId}`
      : "@profile";

  const handleLogout = () => {
    clearAuthSession();
    setIsAuthenticated(false);
    setProfile(null);
    setMenuOpen(false);
    router.push("/login");
    router.refresh();
  };

  const totalResults =
    searchData.videos.length +
    searchData.posts.length +
    searchData.profiles.length +
    searchData.categories.length;

  const renderSection = (
    title: string,
    items: SearchResultItem[],
    fallbackIcon: ReactNode
  ) => {
    if (items.length === 0) return null;

    return (
      <div className="space-y-1">
        <div className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          {title}
        </div>
        {items.map((item) => (
          <Link
            key={`${item.type}-${item.id}`}
            href={getSearchItemHref(item)}
            onClick={() => setSearchOpen(false)}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-zinc-900 transition"
          >
            {item.imageUrl ? (
              <img
                src={item.imageUrl}
                alt={item.title}
                className={`shrink-0 object-cover bg-zinc-900 border border-zinc-800 ${
                  item.type === "PROFILE"
                    ? "w-8 h-8 rounded-full"
                    : "w-10 h-7 rounded-md"
                }`}
              />
            ) : (
              <div
                className={`shrink-0 flex items-center justify-center bg-zinc-900 border border-zinc-800 text-zinc-400 ${
                  item.type === "PROFILE"
                    ? "w-8 h-8 rounded-full"
                    : "w-10 h-7 rounded-md"
                }`}
              >
                {fallbackIcon}
              </div>
            )}

            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-zinc-100 truncate">
                {item.title}
              </p>
              {item.subtitle && (
                <p className="text-[11px] text-zinc-500 truncate">
                  {item.subtitle}
                </p>
              )}
            </div>

            {item.metricCount != null && (
              <span className="text-[10px] text-zinc-500 shrink-0">
                {item.metricCount.toLocaleString("vi-VN")}
              </span>
            )}
          </Link>
        ))}
      </div>
    );
  };

  return (
    <header className="h-16 px-4 lg:px-6 border-b border-zinc-900 bg-[#09090b]/95 backdrop-blur-sm sticky top-0 z-40 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 shrink-0">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-base text-white"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded bg-[#b8f53b] text-black text-xs font-extrabold">
            L
          </span>
          <span>LeeMed</span>
        </Link>
      </div>

      {/* Global Search Box + Dropdown */}
      <div ref={searchBoxRef} className="flex-1 max-w-xl relative">
        <div className="flex items-center relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={effectiveQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => handleQueryInput(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-9 pl-9 pr-8 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b]"
          />
          {effectiveQuery && (
            <button
              type="button"
              onClick={() => handleQueryInput("")}
              aria-label="Xóa từ khóa"
              className="p-1 text-zinc-500 hover:text-white absolute right-2 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {searchOpen && effectiveQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-zinc-800 bg-[#121412] shadow-2xl overflow-hidden z-50">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-2 border-b border-zinc-800/80 overflow-x-auto">
              {SEARCH_TABS.map((tab) => {
                const active = activeType === tab.type;
                return (
                  <button
                    key={tab.type}
                    type="button"
                    onClick={() => setActiveType(tab.type)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition cursor-pointer ${
                      active
                        ? "bg-[#b8f53b] text-zinc-950 font-semibold"
                        : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Results Body */}
            <div className="max-h-96 overflow-y-auto p-1.5 divide-y divide-zinc-900">
              {searchLoading ? (
                <div className="py-8 flex items-center justify-center gap-2 text-xs text-zinc-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#b8f53b]" />
                  <span>Đang tìm kiếm...</span>
                </div>
              ) : searchError ? (
                <div className="py-6 text-center text-xs text-red-400">
                  {searchError}
                </div>
              ) : totalResults === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500">
                  Không tìm thấy kết quả phù hợp cho &ldquo;{effectiveQuery.trim()}&rdquo;.
                </div>
              ) : (
                <>
                  {renderSection(
                    "Danh mục game",
                    searchData.categories,
                    <Gamepad2 className="w-4 h-4 text-[#b8f53b]" />
                  )}
                  {renderSection(
                    "Creator & Hồ sơ",
                    searchData.profiles,
                    <User className="w-4 h-4" />
                  )}
                  {renderSection(
                    "Video",
                    searchData.videos,
                    <Video className="w-4 h-4" />
                  )}
                  {renderSection(
                    "Bài viết",
                    searchData.posts,
                    <FileText className="w-4 h-4" />
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {rightActions}

        {isAuthenticated && profile ? (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              title={`Tài khoản (${handleLabel})`}
              className="group flex flex-col items-center justify-center px-2.5 py-1 rounded-xl hover:bg-zinc-900/80 transition cursor-pointer"
            >
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-9 h-9 rounded-full object-cover border-2 border-zinc-700 group-hover:border-[#b8f53b] transition"
              />
              <span className="text-[11px] font-medium leading-none text-zinc-400 group-hover:text-[#b8f53b] max-w-[100px] truncate mt-1">
                {handleLabel}
              </span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-48 rounded-xl border border-zinc-800 bg-[#121412] p-1 shadow-xl z-50"
              >
                <Link
                  role="menuitem"
                  href={profileHref}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs font-medium text-zinc-200 hover:bg-zinc-800/80 hover:text-white transition"
                >
                  <User className="w-4 h-4 text-[#b8f53b]" />
                  <span>Xem trang cá nhân</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 transition cursor-pointer text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center"
          >
            Đăng nhập
          </Link>
        )}
      </div>
    </header>
  );
}
