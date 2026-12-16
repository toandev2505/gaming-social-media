package com.toandev2505.leemed.post.internal.repository;

import com.toandev2505.leemed.post.entity.Post;
import com.toandev2505.leemed.post.entity.PostStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    @EntityGraph(attributePaths = "mediaUrls")
    Optional<Post> findByIdAndStatusNot(Long id, PostStatus status);

    @EntityGraph(attributePaths = "mediaUrls")
    Page<Post> findAllByStatusOrderByCreatedAtDesc(PostStatus status, Pageable pageable);

    @EntityGraph(attributePaths = "mediaUrls")
    Page<Post> findAllByAccountIdAndStatusOrderByCreatedAtDesc(Long accountId, PostStatus status, Pageable pageable);

    Page<Post> findAllByStatusAndContentContainingIgnoreCaseOrderByCreatedAtDesc(
            PostStatus status, String content, Pageable pageable
    );

}
