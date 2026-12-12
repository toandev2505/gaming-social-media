package com.toandev2505.leemed.profile.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import lombok.*;
import lombok.experimental.FieldDefaults;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class FollowResponse extends BaseDTO {

    Long followerId;
    Long followingId;
    Boolean following;
    Long targetFollowerCount;
    Long currentFollowingCount;
}
