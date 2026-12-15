// frontend/src/modules/reports/models/report.service.ts (thêm hàm createReport & getMyReports)
import { getJson, patchJson, postJson } from "@/core/api/http-client";
import {
  CreateReportRequest,
  ReportQueryParams,
  ReportTicketResponse,
  SpringPageResponse,
  UpdateReportStatusRequest,
} from "./report.types";

const BASE_PATH = "/api/v1/reports";

export const reportService = {
  createReport(payload: CreateReportRequest): Promise<ReportTicketResponse> {
    return postJson<ReportTicketResponse, CreateReportRequest>(
      BASE_PATH,
      payload
    );
  },

  getMyReports(
    page = 0,
    size = 10
  ): Promise<SpringPageResponse<ReportTicketResponse>> {
    return getJson<SpringPageResponse<ReportTicketResponse>>(
      `${BASE_PATH}/me?page=${page}&size=${size}`
    );
  },

  getReports(
    params: ReportQueryParams = {}
  ): Promise<SpringPageResponse<ReportTicketResponse>> {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.targetType) query.set("targetType", params.targetType);
    if (params.targetId != null && !Number.isNaN(params.targetId)) {
      query.set("targetId", String(params.targetId));
    }
    query.set("page", String(params.page ?? 0));
    query.set("size", String(params.size ?? 10));

    return getJson<SpringPageResponse<ReportTicketResponse>>(
      `${BASE_PATH}?${query.toString()}`
    );
  },

  getReportById(reportId: number): Promise<ReportTicketResponse> {
    return getJson<ReportTicketResponse>(`${BASE_PATH}/${reportId}`);
  },

  updateReportStatus(
    reportId: number,
    payload: UpdateReportStatusRequest
  ): Promise<ReportTicketResponse> {
    return patchJson<ReportTicketResponse, UpdateReportStatusRequest>(
      `${BASE_PATH}/${reportId}/status`,
      payload
    );
  },
};
