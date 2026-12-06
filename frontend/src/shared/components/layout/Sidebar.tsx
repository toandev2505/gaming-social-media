"use client";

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

  const navClass = (href: string) => {
    const active = pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));
    return active
      ? "flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-zinc-900 text-[#b8f53b] font-medium border border-zinc-800/80"
      : "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900";
  };

  return (
    <aside className="hidden md:flex w-56 shrink-0 flex-col justify-between border-r border-zinc-900 bg-zinc-950/60 p-3">
      <div className="space-y-6">
        <div>
          <p className="px-2.5 mb-2 text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
            KHÔNG GIAN LÀM VIỆC
          </p>
          <nav className="space-y-1 text-xs">
            <Link href="/" className={navClass("/")}>
              <Home className="w-4 h-4" />
              <span>Trang chủ</span>
            </Link>
            <Link href="/videos" className={navClass("/videos")}>
              <Film className="w-4 h-4" />
              <span>Video</span>
            </Link>
            <Link href="/posts" className={navClass("/posts")}>
              <MessageSquare className="w-4 h-4" />
              <span>Bài viết</span>
            </Link>
            <Link href="/livestreams" className={navClass("/livestreams")}>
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

        {categories.length > 0 && (
          <div>
            <p className="px-2.5 mb-2 text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
              CỘNG ĐỒNG CỦA BẠN
            </p>
            <div className="space-y-1 text-xs">
              {categories.map((cat) => {
                const active = selectedCategoryId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory?.(active ? null : cat.id)}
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
        )}
      </div>

      <Link
        href="/settings/profile"
        className="pt-4 border-t border-zinc-900 text-xs text-zinc-400 hover:text-white flex items-center gap-2 px-2.5"
      >
        <Settings className="w-4 h-4" />
        <span>Cài đặt & trợ giúp</span>
      </Link>
    </aside>
  );
}