"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { creatorApplicationService } from "../models/creator-application.service";
import {
  ApplicationStatus,
  CreatorApplicationResponse,
} from "../models/creator-application.types";

export type StatusFilter = ApplicationStatus | "ALL";

export function useAdminCreatorApplicationsViewModel() {
  const [applications, setApplications] = useState<
    CreatorApplicationResponse[]
  >([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Drawer xét duyệt bên phải (giống Hình 3)
  const [selectedApp, setSelectedApp] =
    useState<CreatorApplicationResponse | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectMode, setRejectMode] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const res = await creatorApplicationService.getApplications({
        status: statusFilter,
        page,
        size: 10,
      });
      setApplications(res.content ?? []);
      setTotalPages(res.totalPages ?? 0);
      setTotalElements(res.totalElements ?? 0);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Không thể tải danh sách đơn đăng ký Creator.");
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const filteredApplications = useMemo(() => {
    const kw = searchKeyword.trim().toLowerCase();
    if (!kw) return applications;
    return applications.filter((item) => {
      return (
        item.desiredChannelName.toLowerCase().includes(kw) ||
        item.desiredHandle.toLowerCase().includes(kw) ||
        String(item.accountId).includes(kw) ||
        (item.fullName ?? "").toLowerCase().includes(kw)
      );
    });
  }, [applications, searchKeyword]);

  const stats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const item of applications) {
      if (item.status === "PENDING") pending += 1;
      else if (item.status === "APPROVED") approved += 1;
      else if (item.status === "REJECTED") rejected += 1;
    }
    return { pending, approved, rejected };
  }, [applications]);

  const openDrawer = (app: CreatorApplicationResponse) => {
    setSelectedApp(app);
    setRejectionReason(app.rejectionReason || "");
    setRejectMode(false);
    setReviewError(null);
  };

  const closeDrawer = () => {
    if (reviewing) return;
    setSelectedApp(null);
    setRejectMode(false);
    setReviewError(null);
  };

  const submitReview = async (approved: boolean) => {
    if (!selectedApp) return;
    setReviewError(null);
    setFeedbackMessage(null);

    const trimmedReason = rejectionReason.trim();
    if (!approved && !trimmedReason) {
      setReviewError("Vui lòng nhập lý do từ chối để người dùng chỉnh sửa.");
      return;
    }
    if (trimmedReason.length > 500) {
      setReviewError("Lý do từ chối tối đa 500 ký tự.");
      return;
    }

    try {
      setReviewing(true);
      const updated = await creatorApplicationService.reviewApplication(
        selectedApp.id,
        {
          approved,
          rejectionReason: approved ? undefined : trimmedReason,
        }
      );

      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSelectedApp(updated);
      setRejectMode(false);
      setFeedbackMessage(
        approved
          ? `Đã phê duyệt đơn #${updated.id} (${updated.desiredHandle}).`
          : `Đã từ chối đơn #${updated.id} (${updated.desiredHandle}).`
      );
    } catch (err) {
      if (err instanceof ApiError) {
        setReviewError(err.message);
      } else {
        setReviewError("Xét duyệt thất bại. Vui lòng thử lại.");
      }
    } finally {
      setReviewing(false);
    }
  };

  return {
    applications: filteredApplications,
    statusFilter,
    setStatusFilter: (next: StatusFilter) => {
      setPage(0);
      setStatusFilter(next);
    },
    searchKeyword,
    setSearchKeyword,
    page,
    setPage,
    totalPages,
    totalElements,
    stats,
    loading,
    errorMessage,
    feedbackMessage,
    selectedApp,
    openDrawer,
    closeDrawer,
    rejectionReason,
    setRejectionReason,
    rejectMode,
    setRejectMode,
    reviewing,
    reviewError,
    submitReview,
    refresh: loadApplications,
  };
}