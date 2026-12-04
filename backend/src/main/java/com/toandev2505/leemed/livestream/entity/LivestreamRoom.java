package com.toandev2505.leemed.livestream.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Builder
@Entity
@Table(name = "livestream_rooms")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class LivestreamRoom extends BaseEntity {

    @Column(name = "creator_id", nullable = false)
    Long creatorId;

    @Column(name = "title", nullable = false, length = 255)
    String title;

    @Column(name = "thumbnail_url", length = 500)
    String thumbnailUrl;

    @Column(name = "stream_key", nullable = false, unique = true, length = 120)
    String streamKey;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    LivestreamStatus status = LivestreamStatus.OFFLINE;

    @Column(name = "vod_url", length = 500)
    String vodUrl;
}
