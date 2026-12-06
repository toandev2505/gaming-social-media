"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

interface HeaderProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  rightActions?: ReactNode;
}

export function Header({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Tìm game, creator hoặc cộng đồng...",
  rightActions,
}: HeaderProps) {
  return (
    <header className="h-14 px-4 lg:px-6 border-b border-zinc-900 bg-[#09090b]/95 sticky top-0 z-30 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-base text-white">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#b8f53b] text-black text-xs font-extrabold">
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

      <div className="flex items-center gap-2.5">
        {rightActions}

        <Link
          href="/login"
          className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center"
        >
          Tài khoản
        </Link>
      </div>
    </header>
  );
}