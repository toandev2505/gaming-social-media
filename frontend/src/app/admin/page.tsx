"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminGuard } from "@/modules/auth/views/AdminGuard";
import { getStoredSession } from "@/modules/auth/models/auth.session";
import {
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
} from "@/modules/auth/viewmodels/useLoginViewModel";

function AdminDashboardContent() {
  const router = useRouter();
  const [username, setUsername] = useState("Admin");

  useEffect(() => {
    const syncSession = () => {
      const session = getStoredSession();
      setUsername(session.user?.username || session.user?.email || "Admin");
    };

    syncSession();
    window.addEventListener("storage", syncSession);
    return () => window.removeEventListener("storage", syncSession);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_USER_KEY);
    router.push("/login");
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#b8f53b]">
            QUẢN TRỊ HỆ THỐNG
          </p>
          <h1 className="text-2xl font-bold text-white">Trang quản trị Admin</h1>
          <p className="text-xs text-zinc-400 mt-0.5">Xin chào, {username}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/reports"
            className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs inline-flex items-center"
          >
            Báo cáo vi phạm
          </Link>
          <Link
            href="/admin/creator-applications"
            className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs inline-flex items-center"
          >
            Đơn Creator
          </Link>
          <Link
            href="/admin/game-categories"
            className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs inline-flex items-center"
          >
            Danh mục game
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="h-9 px-3.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium cursor-pointer"
          >
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 text-sm text-zinc-300">
        Khu vực quản trị LeeMed — bạn có thể thêm các module quản lý người dùng,
        kiểm duyệt video hoặc danh mục game tại đây.
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      <AdminDashboardContent />
    </AdminGuard>
  );
}