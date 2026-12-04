package com.toandev2505.leemed.livestream.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.livestream.entity.LivestreamStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class LivestreamRoomResponse extends BaseDTO {

    Long creatorId;
    String title;
    String thumbnailUrl;
    LivestreamStatus status;
    String vodUrl;
    String playbackUrl;
}
