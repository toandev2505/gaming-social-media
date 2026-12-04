package com.toandev2505.leemed.livestream.internal.repository;

import com.toandev2505.leemed.livestream.entity.LivestreamRoom;
import com.toandev2505.leemed.livestream.entity.LivestreamStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LivestreamRoomRepository extends JpaRepository<LivestreamRoom, Long> {

    Page<LivestreamRoom> findAllByStatusOrderByCreatedAtDesc(LivestreamStatus status, Pageable pageable);

    Page<LivestreamRoom> findAllByCreatorIdOrderByCreatedAtDesc(Long creatorId, Pageable pageable);

    Optional<LivestreamRoom> findByIdAndCreatorId(Long id, Long creatorId);

    boolean existsByStreamKey(String streamKey);
}
