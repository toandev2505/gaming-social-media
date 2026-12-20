"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getStoredSession } from "@/modules/auth/models/auth.session";

export function normalizeRole(rawRole?: string | null): string {
  if (!rawRole) return "";
  return rawRole.trim().toUpperCase().replace(/^ROLE_/, "");
}

export function isAdminRole(rawRole?: string | null): boolean {
  const normalized = normalizeRole(rawRole);
  return normalized === "ADMIN" || normalized === "SUPER_ADMIN";
}

interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const [checked, setChecked] = useState(false);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      const session = getStoredSession();
      const rawRole =
        session.role ||
        (session.user as { role?: string } | undefined)?.role ||
        "";
      setAllowed(isAdminRole(rawRole));
      setChecked(true);
    };

    syncAuth();
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  if (!checked) {
    return (
      <main className="min-h-screen bg-[#09090b] text-zinc-400 flex items-center justify-center p-6 text-xs">
        Đang kiểm tra quyền truy cập...
      </main>
    );
  }

  if (!allowed) {
    return (
      <main className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-6 space-y-4 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-bold text-red-400">
            Không có quyền truy cập
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Trang quản lý báo cáo chỉ dành cho tài khoản có quyền ADMIN.
          </p>
          <div className="flex items-center gap-2.5 pt-1">
            <Link
              href="/videos"
              className="inline-flex items-center justify-center flex-1 h-10 rounded-lg bg-[#b8f53b] text-zinc-950 font-semibold text-xs"
            >
              Quay lại trang Video
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 h-10 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-200 font-medium text-xs"
            >
              Đăng nhập
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}