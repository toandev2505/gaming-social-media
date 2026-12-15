"use client";

import React, { useEffect, useState } from "react";
import { Flag, X, CheckCircle2, Check } from "lucide-react";
import { ReportTargetType } from "../models/report.types";
import { useCreateReportViewModel } from "../viewmodels/useCreateReportViewModel";

interface ReportModalProps {
  open: boolean;
  targetId: number;
  targetType: ReportTargetType;
  targetTitle?: string;
  onClose: () => void;
  onSubmitted?: () => void;
}

const TARGET_LABELS: Record<ReportTargetType, string> = {
  VIDEO: "video",
  POST: "bài viết",
  LIVESTREAM: "livestream",
  COMMENT: "bình luận",
  ACCOUNT: "tài khoản",
};

const QUICK_REASONS = [
  "Spam hoặc quảng cáo lặp lại",
  "Lừa đảo / liên kết độc hại",
  "Ngôn từ thù ghét hoặc quấy rối",
  "Vi phạm bản quyền nội dung",
  "Nội dung phản cảm / không phù hợp",
];

export function ReportModal({
  open,
  targetId,
  targetType,
  targetTitle,
  onClose,
  onSubmitted,
}: ReportModalProps) {
  const vm = useCreateReportViewModel();
  const [selectedPreset, setSelectedPreset] = useState<string>("");
  const [details, setDetails] = useState("");
  const [evidenceText, setEvidenceText] = useState("");

  useEffect(() => {
    if (!open) return;
    setSelectedPreset("");
    setDetails("");
    setEvidenceText("");
    vm.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, targetId, targetType]);

  if (!open) return null;

  const handleSelectPreset = (preset: string) => {
    setSelectedPreset((prev) => (prev === preset ? "" : preset));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const combinedReason = [selectedPreset, details.trim()]
      .filter(Boolean)
      .join(" — ");

    const evidenceUrls = evidenceText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const ok = await vm.submitReport({
      targetId,
      targetType,
      reason: combinedReason,
      evidenceUrls,
    });

    if (ok) {
      onSubmitted?.();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-zinc-900 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/15 text-red-400">
              <Flag className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">
                Báo cáo {TARGET_LABELS[targetType]}
              </h2>
              <p className="text-[11px] text-zinc-400 line-clamp-1">
                {targetTitle
                  ? `${targetTitle} (#${targetId})`
                  : `${targetType} #${targetId}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {vm.successMessage ? (
          <div className="py-4 space-y-4 text-center">
            <CheckCircle2 className="w-10 h-10 text-[#b8f53b] mx-auto" />
            <p className="text-xs text-zinc-200 leading-relaxed">
              {vm.successMessage}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-xs font-semibold text-zinc-950 transition cursor-pointer"
            >
              Hoàn tất
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-zinc-300">
                  Chọn vấn đề chính
                </span>
                {selectedPreset && (
                  <span className="text-[11px] text-[#b8f53b] truncate max-w-[200px]">
                    {selectedPreset}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_REASONS.map((preset) => {
                  const active = selectedPreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectPreset(preset)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] transition cursor-pointer ${
                        active
                          ? "border-[#b8f53b] bg-[#b8f53b]/20 text-[#b8f53b] font-semibold"
                          : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700 hover:text-white"
                      }`}
                    >
                      {active && <Check className="w-3 h-3 shrink-0" />}
                      <span>{preset}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="report-details"
                  className="font-medium text-zinc-300"
                >
                  Mô tả chi tiết
                </label>
                <span className="text-[10px] text-zinc-500">
                  {details.length}/900
                </span>
              </div>
              <textarea
                id="report-details"
                rows={3}
                maxLength={900}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Mô tả rõ vi phạm để quản trị viên dễ kiểm tra..."
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b] resize-none"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="report-evidence"
                className="block font-medium text-zinc-300"
              >
                Link bằng chứng (tùy chọn, mỗi dòng 1 URL)
              </label>
              <textarea
                id="report-evidence"
                rows={2}
                value={evidenceText}
                onChange={(e) => setEvidenceText(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl bg-zinc-900 border border-zinc-800 p-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#b8f53b] resize-none"
              />
            </div>

            {vm.errorMessage && (
              <div className="p-2.5 rounded-lg bg-red-950/60 border border-red-800/70 text-[11px] text-red-300">
                {vm.errorMessage}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-medium transition cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={vm.submitting}
                className="h-9 px-4 rounded-lg bg-red-500 hover:bg-red-400 text-white font-semibold disabled:opacity-40 transition cursor-pointer"
              >
                {vm.submitting ? "Đang gửi..." : "Gửi báo cáo"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
