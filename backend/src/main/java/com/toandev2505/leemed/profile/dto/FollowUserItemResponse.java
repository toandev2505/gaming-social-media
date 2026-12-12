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
public class FollowUserItemResponse extends BaseDTO {

    Long accountId;
    String username;
    String displayName;
    String avatarUrl;
    String bio;
    Long followerCount;
    Long followingCount;
    Boolean following;
}
