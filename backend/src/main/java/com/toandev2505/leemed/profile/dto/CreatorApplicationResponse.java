package com.toandev2505.leemed.profile.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreatorApplicationResponse extends BaseDTO {

    Long accountId;
    String desiredChannelName;
    String desiredHandle;
    String channelDescription;
    Long primaryGameCategoryId;
    String fullName;
    String contactPhone;
    String portfolioLinks;
    String reasonToJoin;
    ApplicationStatus status;
    LocalDateTime reviewedAt;
    String rejectionReason;
}
