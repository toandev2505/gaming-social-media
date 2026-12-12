"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Search, User } from "lucide-react";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import { profileService } from "@/modules/profile/models/profile.service";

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

function resolveAvatarUrl(url?: string | null, seed?: string | null): string {
  const trimmed = url?.trim();
  if (trimmed) return trimmed;
  const safeSeed = encodeURIComponent(seed?.trim() || "leemed-user");
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${safeSeed}`;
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
  searchPlaceholder = "Tìm game, creator hoặc cộng đồng...",
  rightActions,
}: HeaderProps) {
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<HeaderProfileState | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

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

    // Hiển thị ngay thông tin từ session trong lúc chờ gọi /api/v1/profiles/me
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

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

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

  return (
    <header className="h-16 px-4 lg:px-6 border-b border-zinc-900 bg-[#09090b]/95 backdrop-blur-sm sticky top-0 z-40 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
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

      {typeof onSearchChange === "function" && (
        <div className="flex-1 max-w-md hidden sm:flex items-center relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3" />
          <input
            type="text"
            value={searchValue ?? ""}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b]"
          />
        </div>
      )}

      <div className="flex items-center gap-3">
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