package com.toandev2505.leemed.interaction.dto;

import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class InteractionSummaryResponse {

    private InteractionTargetType targetType;
    private Long targetId;
    private long likeCount;
    private long commentCount;
    private long shareCount;
    private boolean likedByCurrentUser;
}
