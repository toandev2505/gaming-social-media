package com.toandev2505.leemed.video.internal.repository;

import com.toandev2505.leemed.video.entity.Video;
import com.toandev2505.leemed.video.entity.VideoStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface VideoRepository extends JpaRepository<Video, Long> {

    Page<Video> findAllByStatusOrderByCreatedAtDesc(VideoStatus status, Pageable pageable);

    Page<Video> findAllByStatusAndGameCategoryIdOrderByCreatedAtDesc(
            VideoStatus status, Long gameCategoryId, Pageable pageable
    );

    Page<Video> findAllByCreatorIdAndStatusNotOrderByCreatedAtDesc(
            Long creatorId, VideoStatus excludedStatus, Pageable pageable
    );

    Optional<Video> findByIdAndStatus(Long id, VideoStatus status);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Video v SET v.viewCount = v.viewCount + 1 WHERE v.id = :videoId")
    int incrementViewCount(@Param("videoId") Long videoId);

    boolean existsByIdAndStatus(Long videoId, VideoStatus videoStatus);

    Page<Video> findAllByStatusAndTitleContainingIgnoreCaseOrStatusAndDescriptionContainingIgnoreCase(
            VideoStatus status1, String title,
            VideoStatus status2, String description,
            Pageable pageable
    );
}
