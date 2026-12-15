// frontend/src/modules/reports/models/report.types.ts
export type ReportTargetType =
  | "ACCOUNT"
  | "VIDEO"
  | "POST"
  | "LIVESTREAM"
  | "COMMENT";

export type ReportStatus =
  | "PENDING"
  | "REVIEWING"
  | "RESOLVED"
  | "REJECTED";

export interface CreateReportRequest {
  targetId: number;
  targetType: ReportTargetType;
  reason: string;
  evidenceUrls?: string[];
}

export interface ReportTicketResponse {
  id: number;
  targetId: number;
  targetType: ReportTargetType;
  reason: string;
  evidenceUrls?: string[] | null;
  confidenceScore?: number | null;
  status: ReportStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface SpringPageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface ReportQueryParams {
  status?: ReportStatus | "";
  targetType?: ReportTargetType | "";
  targetId?: number | null;
  page?: number;
  size?: number;
}

export interface UpdateReportStatusRequest {
  status: ReportStatus;
  confidenceScore?: number | null;
}
