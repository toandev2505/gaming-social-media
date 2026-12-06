"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export function Footer() {
  const [year, setYear] = useState<number>(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-zinc-900 bg-zinc-950/80 text-xs text-zinc-400">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#b8f53b] text-black text-[11px] font-extrabold">
            L
          </span>
          <span className="font-semibold text-zinc-200">LeeMed</span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-500">© {year} LeeMed</span>
        </div>

        <nav className="flex flex-wrap items-center gap-4 text-[11px]">
          <Link href="/" className="hover:text-white transition">
            Trang chủ
          </Link>
          <Link href="/videos" className="hover:text-white transition">
            Video
          </Link>
          <Link href="/posts" className="hover:text-white transition">
            Bài viết
          </Link>
          <Link href="/livestreams" className="hover:text-white transition">
            Livestreams
          </Link>
          <Link href="/settings/profile" className="hover:text-[#b8f53b] transition">
            Cài đặt & trợ giúp
          </Link>
        </nav>
      </div>
    </footer>
  );
}