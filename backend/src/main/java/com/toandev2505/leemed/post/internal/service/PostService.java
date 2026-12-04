package com.toandev2505.leemed.post.internal.service;

import com.toandev2505.leemed.post.dto.CreatePostRequest;
import com.toandev2505.leemed.post.dto.PostResponse;
import com.toandev2505.leemed.post.dto.UpdatePostRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PostService {

    Page<PostResponse> getPosts(Long accountId, Pageable pageable);
    PostResponse getById(Long id);
    PostResponse create(Long accountId, CreatePostRequest request);
    PostResponse update(Long postId, Long currentUserId, UpdatePostRequest request);
    void delete(Long postId, Long currentUserId, boolean isAdmin);
}
