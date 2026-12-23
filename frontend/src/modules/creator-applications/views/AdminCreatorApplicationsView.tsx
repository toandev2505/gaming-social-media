"use client";

import React from "react";
import {
  Check,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import {
  StatusFilter,
  useAdminCreatorApplicationsViewModel,
} from "../viewmodels/useAdminCreatorApplicationsViewModel";
import { ApplicationStatus } from "../models/creator-application.types";

function parseLinks(raw?: string | null): string[] {
  if (!raw) return [];
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatDateTime(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderStatusBadge(status: ApplicationStatus) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3a4a24] bg-[#1e2616] px-2.5 py-0.5 text-[11px] font-semibold text-[#c7f44a]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#c7f44a]" />
        Approved
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        Rejected
      </span>
    );
  }
  if (status === "CANCELLED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-800/70 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
        Cancelled
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
      Pending
    </span>
  );
}

export function AdminCreatorApplicationsView() {
  const vm = useAdminCreatorApplicationsViewModel();

  const filterTabs: { id: StatusFilter; label: string }[] = [
    { id: "ALL", label: `Tất cả (${vm.totalElements})` },
    { id: "PENDING", label: "Chờ duyệt" },
    { id: "APPROVED", label: "Đã duyệt" },
    { id: "REJECTED", label: "Từ chối" },
    { id: "CANCELLED", label: "Đã hủy" },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-[#e7ece4] flex flex-col">
      <Header />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {/* Tiêu đề giống Hình 2 */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8d9689]">
                  ADMIN CONSOLE / XÉT DUYỆT CREATOR
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Xét duyệt đơn đăng ký Creator
                </h1>
                <p className="text-xs sm:text-sm text-[#8d9689]">
                  Kiểm tra thông tin kênh dự kiến và phê duyệt nâng quyền Creator
                  cho người dùng.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void vm.refresh()}
                className="h-9 px-3.5 rounded-xl border border-[#2b312a] bg-[#141714] hover:bg-[#1c201b] text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Làm mới</span>
              </button>
            </div>

            {/* 4 thẻ thống kê giống Hình 2 */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-5 space-y-1">
                <p className="text-xs text-[#8d9689]">Tổng số đơn</p>
                <p className="text-2xl font-bold text-white">
                  {vm.totalElements}
                </p>
                <p className="text-[11px] text-[#7c8479]">Theo bộ lọc hiện tại</p>
              </div>

              <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-5 space-y-1">
                <p className="text-xs text-[#8d9689]">Đang chờ duyệt (trang)</p>
                <p className="text-2xl font-bold text-amber-300">
                  {vm.stats.pending}
                </p>
                <p className="text-[11px] text-[#7c8479]">Cần phản hồi sớm</p>
              </div>

              <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-5 space-y-1">
                <p className="text-xs text-[#8d9689]">Đã phê duyệt (trang)</p>
                <p className="text-2xl font-bold text-[#c7f44a]">
                  {vm.stats.approved}
                </p>
                <p className="text-[11px] text-[#7c8479]">Đã cấp quyền Creator</p>
              </div>

              <div className="rounded-2xl border border-[#1f241e] bg-[#141714] p-5 space-y-1">
                <p className="text-xs text-[#8d9689]">Đã từ chối (trang)</p>
                <p className="text-2xl font-bold text-red-400">
                  {vm.stats.rejected}
                </p>
                <p className="text-[11px] text-[#7c8479]">Có kèm lý do phản hồi</p>
              </div>
            </div>

            {/* Thanh tab trạng thái */}
            <div className="flex flex-wrap items-center gap-2">
              {filterTabs.map((tab) => {
                const active = vm.statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => vm.setStatusFilter(tab.id)}
                    className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                      active
                        ? "bg-[#c7f44a] text-[#101210]"
                        : "border border-[#262c25] bg-[#141714] text-[#b5bdb2] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {vm.feedbackMessage && (
              <div className="rounded-xl border border-[#c7f44a]/35 bg-[#1e2616] px-4 py-3 text-xs text-[#c7f44a]">
                {vm.feedbackMessage}
              </div>
            )}

            {vm.errorMessage && (
              <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                {vm.errorMessage}
              </div>
            )}

            {/* Bảng danh sách đơn giống Hình 2 */}
            <section className="rounded-2xl border border-[#1f241e] bg-[#141714] overflow-hidden">
              <div className="p-5 border-b border-[#1f241e] flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-white">
                  Danh sách đơn đăng ký
                </h2>

                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-[#7c8479] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={vm.searchKeyword}
                    onChange={(e) => vm.setSearchKeyword(e.target.value)}
                    placeholder="Tìm tên kênh, @handle, accountId..."
                    className="w-full h-9 rounded-xl border border-[#262c25] bg-[#0c0e0c] pl-8 pr-3 text-xs text-white outline-none focus:border-[#c7f44a]"
                  />
                </div>
              </div>

              {vm.loading ? (
                <div className="p-6 space-y-3 animate-pulse">
                  <div className="h-12 rounded-xl bg-[#1c201b]" />
                  <div className="h-12 rounded-xl bg-[#1c201b]" />
                  <div className="h-12 rounded-xl bg-[#1c201b]" />
                </div>
              ) : vm.applications.length === 0 ? (
                <div className="p-10 text-center text-xs text-[#8d9689]">
                  Không có đơn đăng ký nào khớp điều kiện lọc.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1f241e] text-[11px] uppercase tracking-wider text-[#7c8479]">
                        <th className="py-3.5 px-5">Tài khoản</th>
                        <th className="py-3.5 px-4">Kênh dự kiến</th>
                        <th className="py-3.5 px-4">Handle</th>
                        <th className="py-3.5 px-4">Portfolio</th>
                        <th className="py-3.5 px-4">Ngày gửi</th>
                        <th className="py-3.5 px-4">Trạng thái</th>
                        <th className="py-3.5 px-5 text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1f241e] text-xs">
                      {vm.applications.map((app) => {
                        const links = parseLinks(app.portfolioLinks);
                        return (
                          <tr
                            key={app.id}
                            className="hover:bg-[#191d19] transition"
                          >
                            <td className="py-3.5 px-5">
                              <p className="font-semibold text-white">
                                Account #{app.accountId}
                              </p>
                              <p className="text-[11px] text-[#7c8479]">
                                Đơn #{app.id}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 font-medium text-white">
                              {app.desiredChannelName}
                            </td>
                            <td className="py-3.5 px-4 text-[#c7f44a]">
                              {app.desiredHandle}
                            </td>
                            <td className="py-3.5 px-4">
                              {links.length > 0 ? (
                                <span className="text-[#b5bdb2]">
                                  {links.length} liên kết
                                </span>
                              ) : (
                                <span className="text-[#7c8479]">Không có</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-[#b5bdb2]">
                              {formatDateTime(app.createdAt)}
                            </td>
                            <td className="py-3.5 px-4">
                              {renderStatusBadge(app.status)}
                            </td>
                            <td className="py-3.5 px-5 text-right">
                              <button
                                type="button"
                                onClick={() => vm.openDrawer(app)}
                                className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                                  app.status === "PENDING"
                                    ? "bg-[#1e2616] border border-[#3a4a24] text-[#c7f44a] hover:bg-[#26311c]"
                                    : "border border-[#2b312a] bg-[#1c201b] text-zinc-200 hover:bg-[#242923]"
                                }`}
                              >
                                {app.status === "PENDING"
                                  ? "Xét duyệt"
                                  : "Xem chi tiết"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Phân trang */}
              {vm.totalPages > 1 && (
                <div className="px-5 py-3.5 border-t border-[#1f241e] flex items-center justify-between text-xs text-[#8d9689]">
                  <span>
                    Trang {vm.page + 1} / {vm.totalPages} · Tổng{" "}
                    {vm.totalElements} đơn
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={vm.page === 0}
                      onClick={() => vm.setPage(Math.max(0, vm.page - 1))}
                      className="h-8 px-3 rounded-lg border border-[#262c25] bg-[#0f110f] text-white disabled:opacity-40 cursor-pointer"
                    >
                      ← Trước
                    </button>
                    <button
                      type="button"
                      disabled={vm.page + 1 >= vm.totalPages}
                      onClick={() => vm.setPage(vm.page + 1)}
                      className="h-8 px-3 rounded-lg border border-[#262c25] bg-[#0f110f] text-white disabled:opacity-40 cursor-pointer"
                    >
                      Sau →
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      <Footer />

      {/* Drawer chi tiết & xét duyệt giống Hình 3 (chỉ giữ trường có trong Entity) */}
      {vm.selectedApp && (
        <div
          onClick={vm.closeDrawer}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full bg-[#111311] border-l border-[#242923] flex flex-col justify-between overflow-y-auto"
          >
            <div className="p-6 space-y-5">
              {/* Header Drawer */}
              <div className="flex items-start justify-between gap-3 border-b border-[#1f241e] pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#8d9689]">
                    APPLICATION #{vm.selectedApp.id}
                  </p>
                  <h2 className="text-lg font-bold text-white mt-0.5">
                    Xét duyệt đơn đăng ký Creator
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={vm.closeDrawer}
                  disabled={vm.reviewing}
                  aria-label="Đóng"
                  className="p-1.5 rounded-lg text-[#8d9689] hover:text-white hover:bg-[#1c201b] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Thẻ định danh tài khoản */}
              <div className="rounded-xl border border-[#242923] bg-[#161916] p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-white">
                    Account #{vm.selectedApp.accountId}
                  </p>
                  <p className="text-[11px] text-[#8d9689] mt-0.5">
                    Gửi lúc: {formatDateTime(vm.selectedApp.createdAt)}
                  </p>
                </div>
                {renderStatusBadge(vm.selectedApp.status)}
              </div>

              {/* Thông tin kênh theo Entity */}
              <div className="space-y-3 rounded-xl border border-[#242923] bg-[#161916] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#c7f44a]">
                  Thông tin kênh đăng ký
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[#7c8479]">Tên kênh dự kiến</p>
                    <p className="font-semibold text-white mt-0.5">
                      {vm.selectedApp.desiredChannelName}
                    </p>
                  </div>
                  <div>
                    <p className="text-[#7c8479]">Handle</p>
                    <p className="font-semibold text-[#c7f44a] mt-0.5">
                      {vm.selectedApp.desiredHandle}
                    </p>
                  </div>
                </div>

                <div className="text-xs">
                  <p className="text-[#7c8479]">Mô tả kênh</p>
                  <p className="text-[#c6cdc3] mt-1 leading-relaxed whitespace-pre-line">
                    {vm.selectedApp.channelDescription ||
                      "Không có mô tả kênh."}
                  </p>
                </div>

                <div className="text-xs">
                  <p className="text-[#7c8479]">Điều khoản Creator</p>
                  <p className="text-[#c7f44a] mt-0.5">
                    ✓ Đã đồng ý điều khoản (agreedToTerms = true)
                  </p>
                </div>
              </div>

              {/* Portfolio links */}
              <div className="space-y-2.5 rounded-xl border border-[#242923] bg-[#161916] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-white">
                  Liên kết tham chiếu (Portfolio)
                </p>
                {parseLinks(vm.selectedApp.portfolioLinks).length > 0 ? (
                  <ul className="space-y-2 text-xs">
                    {parseLinks(vm.selectedApp.portfolioLinks).map(
                      (url, idx) => (
                        <li key={`${url}-${idx}`}>
                          <a
                            href={url.startsWith("http") ? url : `https://${url}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center justify-between gap-2 rounded-lg border border-[#262c25] bg-[#0f110f] px-3 py-2 text-[#c7f44a] hover:border-[#3a4a24]"
                          >
                            <span className="truncate">{url}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="text-xs text-[#7c8479]">
                    Người dùng không cung cấp liên kết ngoài.
                  </p>
                )}
              </div>

              {/* Lý do từ chối (nếu đã từ chối hoặc đang mở chế độ từ chối) */}
              {(vm.selectedApp.status === "REJECTED" ||
                vm.rejectMode ||
                vm.selectedApp.status === "PENDING") && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-zinc-200">
                      Lý do từ chối{" "}
                      {vm.rejectMode && <span className="text-red-400">*</span>}
                    </label>
                    <span className="text-[11px] text-[#7c8479]">
                      {vm.rejectionReason.length}/500
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={500}
                    disabled={
                      vm.selectedApp.status !== "PENDING" || vm.reviewing
                    }
                    value={vm.rejectionReason}
                    onChange={(e) => vm.setRejectionReason(e.target.value)}
                    placeholder="Nhập lý do nếu từ chối đơn (bắt buộc khi bấm Từ chối)..."
                    className="w-full rounded-xl border border-[#262c25] bg-[#0c0e0c] p-3 text-xs text-white outline-none focus:border-red-400 disabled:opacity-60"
                  />
                </div>
              )}

              {vm.selectedApp.reviewedAt && (
                <p className="text-[11px] text-[#7c8479] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    Đã xét duyệt lúc:{" "}
                    {formatDateTime(vm.selectedApp.reviewedAt)}
                  </span>
                </p>
              )}

              {vm.reviewError && (
                <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-300">
                  {vm.reviewError}
                </div>
              )}
            </div>

            {/* Footer hành động giống Hình 3 */}
            <div className="p-5 border-t border-[#1f241e] bg-[#0e100e] space-y-2.5">
              {vm.selectedApp.status === "PENDING" ? (
                <>
                  <p className="text-[11px] text-[#8d9689]">
                    Phê duyệt sẽ tự động tạo kênh Creator và nâng role tài khoản
                    #{vm.selectedApp.accountId}.
                  </p>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={vm.reviewing}
                      onClick={() => void vm.submitReview(true)}
                      className="flex-1 h-10 px-4 rounded-xl bg-[#c7f44a] hover:bg-[#d4fa66] text-[#101210] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>
                        {vm.reviewing ? "Đang xử lý..." : "Approve as Creator"}
                      </span>
                    </button>

                    <button
                        type="button"
                        disabled={vm.reviewing}
                        onClick={() => {
                            vm.setRejectMode(true);
                            void vm.submitReview(false);
                        }}
                        className="h-10 px-4 rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-300 font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                        <XCircle className="w-4 h-4" />
                        <span>Reject with Reason</span>
                    </button>

                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={vm.closeDrawer}
                  className="w-full h-9 rounded-xl border border-[#2b312a] bg-[#1c201b] text-xs font-semibold text-white cursor-pointer"
                >
                  Đóng
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}