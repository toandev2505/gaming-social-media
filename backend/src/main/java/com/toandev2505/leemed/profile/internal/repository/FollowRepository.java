package com.toandev2505.leemed.profile.internal.repository;

import com.toandev2505.leemed.profile.entity.Follow;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface FollowRepository extends JpaRepository<Follow, Long> {

    boolean existsByFollowerIdAndFollowingId(Long followerId, Long followingId);

    Optional<Follow> findByFollowerIdAndFollowingId(Long followerId, Long followingId);

    long deleteByFollowerIdAndFollowingId(Long followerId, Long followingId);

    Page<Follow> findAllByFollowerIdOrderByCreatedAtDesc(Long followerId, Pageable pageable);

    Page<Follow> findAllByFollowingIdOrderByCreatedAtDesc(Long followingId, Pageable pageable);

    List<Follow> findAllByFollowerIdAndFollowingIdIn(Long followerId, Set<Long> followingIds);
}
