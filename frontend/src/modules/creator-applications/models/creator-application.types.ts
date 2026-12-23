export type ApplicationStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface CreatorApplicationResponse {
  id: number;
  accountId: number;
  desiredChannelName: string;
  desiredHandle: string;
  channelDescription?: string | null;
  primaryGameCategoryId?: number | null;
  fullName?: string | null;
  contactPhone?: string | null;
  portfolioLinks?: string | null;
  reasonToJoin?: string | null;
  agreedToTerms?: boolean;
  status: ApplicationStatus;
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  createdAt?: string | null;
  modifiedAt?: string | null;
}

export interface SubmitCreatorApplicationRequest {
  desiredChannelName: string;
  desiredHandle: string;
  channelDescription?: string;
  primaryGameCategoryId?: number | null;
  fullName: string;
  contactPhone?: string;
  portfolioLinks?: string;
  reasonToJoin?: string;
  agreedToTerms: boolean;
}

export interface ReviewCreatorApplicationRequest {
  approved: boolean;
  rejectionReason?: string;
}

export interface CreatorApplicationPageResponse {
  content: CreatorApplicationResponse[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}