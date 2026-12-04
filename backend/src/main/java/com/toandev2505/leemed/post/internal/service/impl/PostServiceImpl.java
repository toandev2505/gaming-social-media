package com.toandev2505.leemed.post.internal.service.impl;

import com.toandev2505.leemed.post.dto.CreatePostRequest;
import com.toandev2505.leemed.post.dto.PostResponse;
import com.toandev2505.leemed.post.dto.UpdatePostRequest;
import com.toandev2505.leemed.post.entity.Post;
import com.toandev2505.leemed.post.entity.PostStatus;
import com.toandev2505.leemed.post.mapper.PostMapper;
import com.toandev2505.leemed.post.internal.repository.PostRepository;
import com.toandev2505.leemed.post.internal.service.PostService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostService {

    private final PostRepository postRepository;
    private final PostMapper postMapper;

    @Override
    @Transactional(readOnly = true)
    public Page<PostResponse> getPosts(Long accountId, Pageable pageable) {
        Page<Post> page = (accountId != null)
                ? postRepository.findAllByAccountIdAndStatusOrderByCreatedAtDesc(accountId, PostStatus.PUBLISHED, pageable)
                : postRepository.findAllByStatusOrderByCreatedAtDesc(PostStatus.PUBLISHED, pageable);
        return page.map(postMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public PostResponse getById(Long id) {
        Post post = postRepository.findByIdAndStatusNot(id, PostStatus.DELETED)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy bài viết với id: " + id));
        return postMapper.toResponse(post);
    }

    @Override
    @Transactional
    public PostResponse create(Long accountId, CreatePostRequest request) {
        Post post = postMapper.toEntity(request, accountId, PostStatus.PUBLISHED);
        post.setMediaUrls(new ArrayList<>(post.getMediaUrls()));
        return postMapper.toResponse(postRepository.save(post));
    }

    @Override
    @Transactional
    public PostResponse update(Long postId, Long currentUserId, UpdatePostRequest request) {
        Post post = postRepository.findByIdAndStatusNot(postId, PostStatus.DELETED)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy bài viết với id: " + postId));

        if (!post.getAccountId().equals(currentUserId)) {
            throw new AccessDeniedException("Bạn không có quyền chỉnh sửa bài viết này");
        }

        post.setContent(request.getContent().trim());

        post.getMediaUrls().clear();
        if (request.getMediaUrls() != null) {
            post.getMediaUrls().addAll(postMapper.sanitizeUrls(request.getMediaUrls()));
        }

        if (request.getStatus() != null && request.getStatus() != PostStatus.DELETED) {
            post.setStatus(request.getStatus());
        }

        return postMapper.toResponse(postRepository.save(post));
    }

    @Override
    @Transactional
    public void delete(Long postId, Long currentUserId, boolean isAdmin) {
        Post post = postRepository.findByIdAndStatusNot(postId, PostStatus.DELETED)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy bài viết với id: " + postId));

        if (!isAdmin && !post.getAccountId().equals(currentUserId)) {
            throw new AccessDeniedException("Bạn không có quyền xóa bài viết này");
        }

        post.setStatus(PostStatus.DELETED);
        postRepository.save(post);
    }
}
