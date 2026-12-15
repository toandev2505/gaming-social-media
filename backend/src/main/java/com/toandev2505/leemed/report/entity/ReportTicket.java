package com.toandev2505.leemed.report.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Builder
@Entity
@Table(name = "reports")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ReportTicket extends BaseEntity {

    @Column(name = "reporter_id", nullable = false)
    Long reporterId;

    @Column(name = "target_id", nullable = false)
    Long targetId;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 30)
    ReportTargetType targetType;

    @Column(name = "reason", nullable = false, length = 1000)
    String reason;

    @Column(name = "evidence_urls", columnDefinition = "TEXT")
    String evidenceUrls;

    @Column(name = "confidence_score")
    Double confidenceScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    ReportStatus status = ReportStatus.PENDING;
}
