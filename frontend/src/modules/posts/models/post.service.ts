import {
    deleteRequest,
    getJson,
    postJson,
    putJson,
  } from "@/core/api/http-client";
  import {
    CreatePostRequest,
    PageResponse,
    PostResponse,
    UpdatePostRequest,
  } from "./post.types";
  
  export interface GetPostsParams {
    accountId?: number | null;
    page?: number;
    size?: number;
  }
  
  export const postService = {
    getPosts(params: GetPostsParams = {}): Promise<PageResponse<PostResponse>> {
      const query = new URLSearchParams();
      if (params.accountId != null) {
        query.set("accountId", String(params.accountId));
      }
      query.set("page", String(params.page ?? 0));
      query.set("size", String(params.size ?? 10));
  
      return getJson<PageResponse<PostResponse>>(
        `/api/v1/posts?${query.toString()}`
      );
    },
  
    getById(id: number): Promise<PostResponse> {
      return getJson<PostResponse>(`/api/v1/posts/${id}`);
    },
  
    create(payload: CreatePostRequest): Promise<PostResponse> {
      return postJson<PostResponse, CreatePostRequest>("/api/v1/posts", payload);
    },
  
    update(id: number, payload: UpdatePostRequest): Promise<PostResponse> {
      return putJson<PostResponse, UpdatePostRequest>(
        `/api/v1/posts/${id}`,
        payload
      );
    },
  
    delete(id: number): Promise<void> {
      return deleteRequest(`/api/v1/posts/${id}`);
    },
  };