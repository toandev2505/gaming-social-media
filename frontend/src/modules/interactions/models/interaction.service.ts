import {
    deleteRequest,
    getJson,
    postJson,
    putJson,
  } from "@/core/api/http-client";
  import {
    CreateCommentRequest,
    InteractionResponse,
    InteractionSummaryResponse,
    InteractionTargetType,
    PageResponse,
    ShareRequest,
    ToggleLikeRequest,
    UpdateCommentRequest,
  } from "./interaction.types";
  
  export const interactionService = {
    getSummary(
      targetType: InteractionTargetType,
      targetId: number
    ): Promise<InteractionSummaryResponse> {
      const query = new URLSearchParams({
        targetType,
        targetId: String(targetId),
      });
      return getJson<InteractionSummaryResponse>(
        `/api/v1/interactions/summary?${query.toString()}`
      );
    },
  
    getComments(
      targetType: InteractionTargetType,
      targetId: number,
      page = 0,
      size = 10
    ): Promise<PageResponse<InteractionResponse>> {
      const query = new URLSearchParams({
        targetType,
        targetId: String(targetId),
        page: String(page),
        size: String(size),
      });
      return getJson<PageResponse<InteractionResponse>>(
        `/api/v1/interactions/comments?${query.toString()}`
      );
    },
  
    toggleLike(payload: ToggleLikeRequest): Promise<InteractionSummaryResponse> {
      return postJson<InteractionSummaryResponse, ToggleLikeRequest>(
        "/api/v1/interactions/likes/toggle",
        payload
      );
    },
  
    addComment(payload: CreateCommentRequest): Promise<InteractionResponse> {
      return postJson<InteractionResponse, CreateCommentRequest>(
        "/api/v1/interactions/comments",
        payload
      );
    },
  
    updateComment(
      commentId: number,
      payload: UpdateCommentRequest
    ): Promise<InteractionResponse> {
      return putJson<InteractionResponse, UpdateCommentRequest>(
        `/api/v1/interactions/comments/${commentId}`,
        payload
      );
    },
  
    deleteComment(commentId: number): Promise<void> {
      return deleteRequest(`/api/v1/interactions/comments/${commentId}`);
    },
  
    share(payload: ShareRequest): Promise<InteractionSummaryResponse> {
      return postJson<InteractionSummaryResponse, ShareRequest>(
        "/api/v1/interactions/shares",
        payload
      );
    },
  };