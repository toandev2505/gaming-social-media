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
public class LivestreamHostDetailResponse extends BaseDTO {

    private Long creatorId;
    private String title;
    private String thumbnailUrl;
    private String streamKey;
    private LivestreamStatus status;
    private String vodUrl;
}
