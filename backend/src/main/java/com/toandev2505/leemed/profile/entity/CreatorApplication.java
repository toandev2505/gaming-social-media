package com.toandev2505.leemed.profile.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Builder
@Entity
@Table(name = "creator_applications")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreatorApplication extends BaseEntity {

    @Column(name = "account_id", nullable = false)
    Long accountId;

    @Column(name = "desired_channel_name", nullable = false, length = 120)
    String desiredChannelName;

    @Column(name = "desired_handle", nullable = false, length = 60)
    String desiredHandle;

    @Column(name = "channel_description", length = 1000)
    String channelDescription;

    @Column(name = "portfolio_links", columnDefinition = "TEXT")
    String portfolioLinks;

    @Column(name = "agreed_to_terms", nullable = false)
    @Builder.Default
    boolean agreedToTerms = true;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    ApplicationStatus status = ApplicationStatus.PENDING;

    @Column(name = "reviewed_at")
    LocalDateTime reviewedAt;

    @Column(name = "rejection_reason", length = 500)
    String rejectionReason;
}
