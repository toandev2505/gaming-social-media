package com.toandev2505.leemed.video.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@SuperBuilder
@Entity
@Table(
        name = "videos",
        indexes = {
                @Index(name = "idx_video_creator_status", columnList = "creator_id, status"),
                @Index(name = "idx_video_category_status", columnList = "game_category_id, status"),
                @Index(name = "idx_video_view_count", columnList = "view_count")
        }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Video extends BaseEntity {

    @Column(name = "creator_id", nullable = false)
    Long creatorId;

    @Column(nullable = false, length = 200)
    String title;

    @Column(columnDefinition = "TEXT")
    String description;

    @Column(name = "video_url", nullable = false, length = 500)
    String videoUrl;

    @Column(name = "thumbnail_url", length = 500)
    String thumbnailUrl;

    @Column(name = "game_category_id")
    Long gameCategoryId;

    @Column(name = "duration_seconds")
    Integer durationSeconds;

    @Column(name = "view_count", nullable = false)
    @Builder.Default
    Long viewCount = 0L;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    VideoStatus status = VideoStatus.PUBLISHED;
}

