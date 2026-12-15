// frontend/src/modules/reports/viewmodels/useCreateReportViewModel.ts
"use client";

import { useCallback, useState } from "react";
import { ApiError } from "@/core/api/http-client";
import { reportService } from "../models/report.service";
import { ReportTargetType } from "../models/report.types";

export function useCreateReportViewModel() {
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const reset = useCallback(() => {
    setErrorMessage(null);
    setSuccessMessage(null);
  }, []);

  const submitReport = useCallback(
    async (params: {
      targetId: number;
      targetType: ReportTargetType;
      reason: string;
      evidenceUrls?: string[];
    }): Promise<boolean> => {
      const trimmedReason = params.reason.trim();
      if (!trimmedReason) {
        setErrorMessage("Vui lòng nhập hoặc chọn lý do báo cáo.");
        return false;
      }
      if (trimmedReason.length > 1000) {
        setErrorMessage("Lý do báo cáo tối đa 1000 ký tự.");
        return false;
      }

      try {
        setSubmitting(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        const cleanedUrls = (params.evidenceUrls ?? [])
          .map((u) => u.trim())
          .filter(Boolean);

        await reportService.createReport({
          targetId: params.targetId,
          targetType: params.targetType,
          reason: trimmedReason,
          evidenceUrls: cleanedUrls.length > 0 ? cleanedUrls : undefined,
        });

        setSuccessMessage("Đã gửi báo cáo. Đội ngũ kiểm duyệt sẽ xem xét sớm nhất.");
        return true;
      } catch (err) {
        if (err instanceof ApiError) {
          setErrorMessage(
            err.status === 401
              ? "Vui lòng đăng nhập để gửi báo cáo."
              : err.message
          );
        } else {
          setErrorMessage("Không thể gửi báo cáo lúc này. Vui lòng thử lại.");
        }
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    []
  );

  return {
    submitting,
    errorMessage,
    successMessage,
    submitReport,
    reset,
  };
}
