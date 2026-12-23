import { getJson, patchJson, postJson } from "@/core/api/http-client";
import {
  ApplicationStatus,
  CreatorApplicationPageResponse,
  CreatorApplicationResponse,
  ReviewCreatorApplicationRequest,
  SubmitCreatorApplicationRequest,
} from "./creator-application.types";

const BASE_PATH = "/api/v1/creator-applications";

export interface GetApplicationsParams {
  status?: ApplicationStatus | "ALL";
  page?: number;
  size?: number;
  sort?: string;
}

export const creatorApplicationService = {
  submitApplication(
    payload: SubmitCreatorApplicationRequest
  ): Promise<CreatorApplicationResponse> {
    return postJson<CreatorApplicationResponse, SubmitCreatorApplicationRequest>(
      BASE_PATH,
      payload
    );
  },

  getMyApplication(): Promise<CreatorApplicationResponse> {
    return getJson<CreatorApplicationResponse>(`${BASE_PATH}/me`);
  },

  getApplications(
    params: GetApplicationsParams = {}
  ): Promise<CreatorApplicationPageResponse> {
    const query = new URLSearchParams();
    if (params.status && params.status !== "ALL") {
      query.set("status", params.status);
    }
    query.set("page", String(params.page ?? 0));
    query.set("size", String(params.size ?? 10));
    query.set("sort", params.sort ?? "createdAt,desc");
    return getJson<CreatorApplicationPageResponse>(
      `${BASE_PATH}?${query.toString()}`
    );
  },

  reviewApplication(
    applicationId: number | string,
    payload: ReviewCreatorApplicationRequest
  ): Promise<CreatorApplicationResponse> {
    return patchJson<CreatorApplicationResponse, ReviewCreatorApplicationRequest>(
      `${BASE_PATH}/${applicationId}/review`,
      payload
    );
  },
};