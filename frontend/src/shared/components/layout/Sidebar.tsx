"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Film,
  MessageSquare,
  Radio,
  Gamepad2,
  Tag,
  Wallet,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

export interface SidebarCategory {
  id: number;
  label: string;
}

interface SidebarProps {
  categories?: SidebarCategory[];
  selectedCategoryId?: number | null;
  onSelectCategory?: (categoryId: number | null) => void;
}

export function Sidebar({
  categories = [],
  selectedCategoryId = null,
  onSelectCategory,
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const widthClass = collapsed ? "w-[68px]" : "w-60";

  const navClass = (href: string) => {
    const active =
      pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));
    return active
      ? `flex items-center ${collapsed ? "justify-center" : "gap-3"} px-2.5 py-2.5 rounded-lg bg-zinc-900 text-[#b8f53b] font-medium border border-zinc-800/80 transition`
      : `flex items-center ${collapsed ? "justify-center" : "gap-3"} px-2.5 py-2.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition`;
  };

  return (
    <>
      {/* Spacer giữ chỗ trong luồng flex để nội dung bên phải không bị sidebar fixed đè lên */}
      <div className={`hidden md:block shrink-0 transition-all duration-200 ${widthClass}`} />

      {/* Sidebar cố định kiểu YouTube khi cuộn trang */}
      <aside
        className={`hidden md:flex fixed left-0 top-14 bottom-0 z-30 shrink-0 flex-col justify-between overflow-y-auto border-r border-zinc-900 bg-zinc-950 p-3 transition-all duration-200 ${widthClass}`}
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between px-1">
            {!collapsed && (
              <p className="px-1.5 text-[11px] font-semibold tracking-wider uppercase text-zinc-500">
                KHÔNG GIAN LÀM VIỆC
              </p>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              title={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
              className={`p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition cursor-pointer ${
                collapsed ? "mx-auto" : ""
              }`}
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="space-y-1 text-sm">
            <Link href="/" title="Trang chủ" className={navClass("/")}>
              <Home className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Trang chủ</span>}
            </Link>

            <Link href="/videos" title="Video" className={navClass("/videos")}>
              <Film className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Video</span>}
            </Link>

            <Link href="/posts" title="Bài viết" className={navClass("/posts")}>
              <MessageSquare className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Bài viết</span>}
            </Link>

            <Link
              href="/livestreams"
              title="Livestream"
              className={navClass("/livestreams")}
            >
              <Radio className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Livestream</span>}
            </Link>

            <Link
              href="/game-categories"
              title="Danh mục game"
              className={navClass("/game-categories")}
            >
              <Gamepad2 className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Danh mục game</span>}
            </Link>

            <span
              title="Sản phẩm Affiliate"
              className={`flex items-center ${
                collapsed ? "justify-center" : "gap-3"
              } px-2.5 py-2.5 rounded-lg text-zinc-500`}
            >
              <Tag className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Sản phẩm Affiliate</span>}
            </span>

            <Link
              href="/wallet"
              title="Ví / Tài chính"
              className={`flex items-center ${
                collapsed ? "justify-center" : "gap-3"
              } px-2.5 py-2.5 rounded-lg text-sm transition ${
                pathname === "/wallet" || pathname?.startsWith("/wallet/")
                  ? "bg-[#b8f53b]/15 text-[#b8f53b] font-semibold"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-900"
              }`}
            >
              <Wallet className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Ví / Tài chính</span>}
            </Link>
          </nav>
        </div>

        <Link
          href="/settings/profile"
          title="Cài đặt & trợ giúp"
          className={`pt-4 border-t border-zinc-900 text-sm text-zinc-400 hover:text-white flex items-center ${
            collapsed ? "justify-center px-1" : "gap-2.5 px-2.5"
          } transition`}
        >
          <Settings className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Cài đặt & trợ giúp</span>}
        </Link>
      </aside>
    </>
  );
}