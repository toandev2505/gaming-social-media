// frontend/src/modules/reports/viewmodels/useAdminReportsViewModel.ts
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { reportService } from "../models/report.service";
import {
  ReportStatus,
  ReportTargetType,
  ReportTicketResponse,
} from "../models/report.types";

export function useAdminReportsViewModel(pageSize = 10) {
  const [reports, setReports] = useState<ReportTicketResponse[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "">("");
  const [targetTypeFilter, setTargetTypeFilter] = useState<
    ReportTargetType | ""
  >("");
  const [targetIdInput, setTargetIdInput] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [selectedReport, setSelectedReport] =
    useState<ReportTicketResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const parsedTargetId = useMemo(() => {
    const trimmed = targetIdInput.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) && num > 0 ? num : null;
  }, [targetIdInput]);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);

      const res = await reportService.getReports({
        status: statusFilter,
        targetType: targetTypeFilter,
        targetId: parsedTargetId,
        page,
        size: pageSize,
      });

      setReports(res.content ?? []);
      setTotalPages(res.totalPages ?? 0);
      setTotalElements(res.totalElements ?? 0);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải danh sách báo cáo.");
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, targetTypeFilter, parsedTargetId, page, pageSize]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const filteredReports = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return reports;
    return reports.filter(
      (r) =>
        String(r.id).includes(kw) ||
        String(r.targetId).includes(kw) ||
        r.reason.toLowerCase().includes(kw) ||
        r.targetType.toLowerCase().includes(kw)
    );
  }, [reports, searchKeyword]);

  const stats = useMemo(() => {
    let pending = 0;
    let reviewing = 0;
    let highRisk = 0;
    let resolved = 0;

    for (const r of reports) {
      if (r.status === "PENDING") pending += 1;
      if (r.status === "REVIEWING") reviewing += 1;
      if (r.status === "RESOLVED") resolved += 1;
      if (typeof r.confidenceScore === "number" && r.confidenceScore >= 0.85) {
        highRisk += 1;
      }
    }

    return {
      total: totalElements,
      pending,
      reviewing,
      highRisk,
      resolved,
    };
  }, [reports, totalElements]);

  const selectStatusFilter = useCallback((nextStatus: ReportStatus | "") => {
    setStatusFilter(nextStatus);
    setPage(0);
  }, []);

  const selectTargetTypeFilter = useCallback(
    (nextType: ReportTargetType | "") => {
      setTargetTypeFilter(nextType);
      setPage(0);
    },
    []
  );

  const openReportDetail = useCallback(async (report: ReportTicketResponse) => {
    setSelectedReport(report);
    try {
      const fresh = await reportService.getReportById(report.id);
      setSelectedReport(fresh);
    } catch {
      // Giữ dữ liệu item hiện tại nếu gọi chi tiết gặp lỗi
    }
  }, []);

  const updateStatus = useCallback(
    async (
      reportId: number,
      status: ReportStatus,
      confidenceScore?: number | null
    ) => {
      try {
        setUpdatingId(reportId);
        setErrorMessage(null);
        setFeedbackMessage(null);

        const updated = await reportService.updateReportStatus(reportId, {
          status,
          confidenceScore:
            confidenceScore != null && !Number.isNaN(confidenceScore)
              ? confidenceScore
              : undefined,
        });

        setReports((prev) =>
          prev.map((item) => (item.id === reportId ? updated : item))
        );
        setSelectedReport((prev) => (prev?.id === reportId ? updated : prev));
        setFeedbackMessage(
          `Đã cập nhật báo cáo #${reportId} sang trạng thái ${status}.`
        );
      } catch (err) {
        if (err instanceof ApiError) {
          setErrorMessage(err.message);
        } else {
          setErrorMessage("Cập nhật trạng thái báo cáo thất bại.");
        }
      } finally {
        setUpdatingId(null);
      }
    },
    []
  );

  return {
    reports: filteredReports,
    rawReportsCount: reports.length,
    statusFilter,
    selectStatusFilter,
    targetTypeFilter,
    selectTargetTypeFilter,
    targetIdInput,
    setTargetIdInput,
    searchKeyword,
    setSearchKeyword,
    page,
    setPage,
    totalPages,
    totalElements,
    stats,
    selectedReport,
    setSelectedReport,
    openReportDetail,
    updateStatus,
    loading,
    updatingId,
    errorMessage,
    feedbackMessage,
    refresh: loadReports,
  };
}
