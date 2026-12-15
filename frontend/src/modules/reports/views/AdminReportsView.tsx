// frontend/src/modules/reports/views/AdminReportsView.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Search,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  X,
  RefreshCw,
} from "lucide-react";
import {
  ReportStatus,
  ReportTargetType,
  ReportTicketResponse,
} from "../models/report.types";
import { useAdminReportsViewModel } from "../viewmodels/useAdminReportsViewModel";

const STATUS_TABS: { value: ReportStatus | ""; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "PENDING", label: "Chờ xử lý (PENDING)" },
  { value: "REVIEWING", label: "Đang xem xét (REVIEWING)" },
  { value: "RESOLVED", label: "Đã xử lý (RESOLVED)" },
  { value: "REJECTED", label: "Từ chối (REJECTED)" },
];

const TARGET_TYPES: { value: ReportTargetType | ""; label: string }[] = [
  { value: "", label: "Tất cả loại đối tượng" },
  { value: "VIDEO", label: "VIDEO" },
  { value: "POST", label: "POST" },
  { value: "LIVESTREAM", label: "LIVESTREAM" },
  { value: "COMMENT", label: "COMMENT" },
  { value: "ACCOUNT", label: "ACCOUNT" },
];

function statusBadgeClass(status: ReportStatus): string {
  switch (status) {
    case "PENDING":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "REVIEWING":
      return "bg-sky-500/15 text-sky-300 border-sky-500/30";
    case "RESOLVED":
      return "bg-[#b8f53b]/15 text-[#b8f53b] border-[#b8f53b]/30";
    case "REJECTED":
      return "bg-red-500/15 text-red-300 border-red-500/30";
  }
}

function formatConfidence(score?: number | null): string {
  if (typeof score !== "number" || Number.isNaN(score)) return "—";
  return `${score.toFixed(2)} (${Math.round(score * 100)}%)`;
}

export function AdminReportsView() {
  const vm = useAdminReportsViewModel(10);

  const [modalStatus, setModalStatus] = useState<ReportStatus>("REVIEWING");
  const [modalScore, setModalScore] = useState<string>("");

  useEffect(() => {
    if (!vm.selectedReport) return;
    setModalStatus(vm.selectedReport.status);
    setModalScore(
      typeof vm.selectedReport.confidenceScore === "number"
        ? String(vm.selectedReport.confidenceScore)
        : ""
    );
  }, [vm.selectedReport]);

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vm.selectedReport) return;

    const trimmedScore = modalScore.trim();
    const parsedScore = trimmedScore === "" ? null : Number(trimmedScore);

    await vm.updateStatus(vm.selectedReport.id, modalStatus, parsedScore);
  };

  const renderEvidenceList = (report: ReportTicketResponse) => {
    const urls = report.evidenceUrls ?? [];
    if (!urls.length) {
      return (
        <p className="text-xs text-zinc-500">Không có đường dẫn bằng chứng.</p>
      );
    }

    return (
      <div className="space-y-1.5">
        {urls.map((url, idx) => (
          <a
            key={`${url}-${idx}`}
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-zinc-900/80 px-3 py-2 text-xs text-zinc-200 hover:border-[#b8f53b]/50 hover:text-[#b8f53b] transition"
          >
            <span className="truncate">{url}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </a>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex">
      {/* Left Admin Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col justify-between border-r border-zinc-900 bg-zinc-950 p-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-1">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#b8f53b] text-black text-xs font-extrabold">
              L
            </span>
            <div>
              <p className="text-sm font-bold text-white leading-none">
                LeeMed
              </p>
              <p className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500 mt-1">
                ADMIN CONSOLE
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="px-2.5 text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
              KIỂM DUYỆT & BÁO CÁO
            </p>
            <div className="flex items-center gap-2.5 rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2.5 text-xs font-semibold text-[#b8f53b]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Report queue</span>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-900 pt-3 space-y-2 text-xs">
          <Link
            href="/"
            className="block rounded-lg px-2.5 py-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-white transition"
          >
            ← Quay lại LeeMed
          </Link>
          <p className="px-2.5 text-[11px] text-zinc-600">© 2026 LeeMed</p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 sticky top-0 z-30 border-b border-zinc-900 bg-[#09090b]/95 backdrop-blur px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={vm.searchKeyword}
              onChange={(e) => vm.setSearchKeyword(e.target.value)}
              placeholder="Tìm theo mã report, targetId, lý do..."
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b]"
            />
          </div>

          <button
            type="button"
            onClick={() => void vm.refresh()}
            className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 lg:p-6 space-y-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-[#b8f53b]">
              ADMIN WORKSPACE / REPORTS
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white mt-0.5">
              Quản lý báo cáo vi phạm
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Rà soát report từ cộng đồng, kiểm tra độ tin cậy và cập nhật trạng
              thái xử lý.
            </p>
          </div>

          {/* 4 Summary Cards */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Tổng báo cáo</p>
              <p className="text-2xl font-bold text-white mt-1">
                {vm.stats.total}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Theo bộ lọc hiện tại
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Rủi ro cao (≥ 0.85)</p>
              <p className="text-2xl font-bold text-red-400 mt-1">
                {vm.stats.highRisk}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Trong trang hiện tại
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Chờ xử lý</p>
              <p className="text-2xl font-bold text-amber-300 mt-1">
                {vm.stats.pending}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Trạng thái PENDING
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4">
              <p className="text-xs text-zinc-400">Đang rà soát</p>
              <p className="text-2xl font-bold text-sky-300 mt-1">
                {vm.stats.reviewing}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Trạng thái REVIEWING
              </p>
            </div>
          </div>

          {/* Status Tabs + Target Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {STATUS_TABS.map((tab) => {
                const active = vm.statusFilter === tab.value;
                return (
                  <button
                    key={tab.label}
                    type="button"
                    onClick={() => vm.selectStatusFilter(tab.value)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-[#b8f53b] text-zinc-950 font-semibold"
                        : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={vm.targetTypeFilter}
                onChange={(e) =>
                  vm.selectTargetTypeFilter(
                    e.target.value as ReportTargetType | ""
                  )
                }
                aria-label="Lọc loại đối tượng"
                className="h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-[#b8f53b]"
              >
                {TARGET_TYPES.map((t) => (
                  <option key={t.label} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                value={vm.targetIdInput}
                onChange={(e) => {
                  vm.setTargetIdInput(e.target.value);
                  vm.setPage(0);
                }}
                placeholder="Target ID..."
                className="h-9 w-28 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b]"
              />
            </div>
          </div>

          {vm.errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300 flex items-center justify-between">
              <span>{vm.errorMessage}</span>
              <button
                type="button"
                onClick={() => void vm.refresh()}
                className="px-2.5 py-1 rounded bg-red-900/70 text-white cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {vm.feedbackMessage && (
            <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
              {vm.feedbackMessage}
            </div>
          )}

          {/* Table */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    <th className="py-3.5 px-4">Report & Lý do</th>
                    <th className="py-3.5 px-4">Đối tượng</th>
                    <th className="py-3.5 px-4">Confidence</th>
                    <th className="py-3.5 px-4">Trạng thái</th>
                    <th className="py-3.5 px-4 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900 text-xs">
                  {vm.loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={5} className="p-4">
                          <div className="h-8 rounded bg-zinc-900 animate-pulse" />
                        </td>
                      </tr>
                    ))
                  ) : vm.reports.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="p-10 text-center text-zinc-400"
                      >
                        Không có báo cáo nào phù hợp.
                      </td>
                    </tr>
                  ) : (
                    vm.reports.map((report) => {
                      const busy = vm.updatingId === report.id;
                      return (
                        <tr
                          key={report.id}
                          className="hover:bg-zinc-900/40 transition"
                        >
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-semibold text-white">
                              #{report.id} ·{" "}
                              <span className="line-clamp-1">
                                {report.reason}
                              </span>
                            </p>
                            <p className="text-[11px] text-zinc-500 mt-0.5">
                              {report.createdAt || "Vừa cập nhật"} ·{" "}
                              {report.evidenceUrls?.length ?? 0} bằng chứng
                            </p>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-medium text-zinc-200">
                              {report.targetType}
                            </span>
                            <span className="text-zinc-500">
                              {" "}
                              #{report.targetId}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300">
                            {formatConfidence(report.confidenceScore)}
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${statusBadgeClass(
                                report.status
                              )}`}
                            >
                              {report.status}
                            </span>
                          </td>

                          <td className="py-3.5 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void vm.updateStatus(
                                    report.id,
                                    "RESOLVED",
                                    report.confidenceScore
                                  )
                                }
                                className="h-7 px-2.5 rounded-lg bg-[#b8f53b]/15 hover:bg-[#b8f53b]/25 text-[#b8f53b] font-medium disabled:opacity-40 transition cursor-pointer"
                              >
                                Resolve
                              </button>

                              <button
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                  void vm.updateStatus(
                                    report.id,
                                    "REJECTED",
                                    report.confidenceScore
                                  )
                                }
                                className="h-7 px-2.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 font-medium disabled:opacity-40 transition cursor-pointer"
                              >
                                Reject
                              </button>

                              <button
                                type="button"
                                onClick={() => void vm.openReportDetail(report)}
                                className="h-7 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-medium transition cursor-pointer"
                              >
                                Chi tiết
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {vm.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-zinc-900 px-4 py-3 text-xs text-zinc-400">
                <span>
                  Trang {vm.page + 1} / {vm.totalPages} ({vm.totalElements}{" "}
                  báo cáo)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={vm.page <= 0}
                    onClick={() => vm.setPage((p) => Math.max(0, p - 1))}
                    className="h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Trước</span>
                  </button>
                  <button
                    type="button"
                    disabled={vm.page >= vm.totalPages - 1}
                    onClick={() => vm.setPage((p) => p + 1)}
                    className="h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Sau</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal Chi tiết & Cập nhật trạng thái */}
      {vm.selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  Báo cáo #{vm.selectedReport.id}
                </h2>
                <p className="text-xs text-zinc-400">
                  {vm.selectedReport.targetType} · Target ID #
                  {vm.selectedReport.targetId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => vm.setSelectedReport(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-zinc-300">Lý do báo cáo</p>
              <p className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 text-zinc-200 leading-relaxed">
                {vm.selectedReport.reason}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-zinc-300">Bằng chứng</p>
              {renderEvidenceList(vm.selectedReport)}
            </div>

            <form onSubmit={handleSaveModal} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="block font-medium text-zinc-300">
                    Trạng thái xử lý
                  </label>
                  <select
                    value={modalStatus}
                    onChange={(e) =>
                      setModalStatus(e.target.value as ReportStatus)
                    }
                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-[#b8f53b]"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="REVIEWING">REVIEWING</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-medium text-zinc-300">
                    Confidence score (0.0 – 1.0)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="1"
                    value={modalScore}
                    onChange={(e) => setModalScore(e.target.value)}
                    placeholder="Ví dụ: 0.92"
                    className="w-full h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => vm.setSelectedReport(null)}
                  className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-zinc-300 cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={vm.updatingId === vm.selectedReport.id}
                  className="h-9 px-4 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-xs font-semibold text-zinc-950 disabled:opacity-40 cursor-pointer"
                >
                  Lưu cập nhật
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
