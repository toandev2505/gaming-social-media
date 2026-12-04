package com.toandev2505.leemed.interaction.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Builder
@Entity
@Table(
        name = "interactions",
        indexes = {
                @Index(name = "idx_interaction_target", columnList = "target_type, target_id, type, status"),
                @Index(name = "idx_interaction_account_target", columnList = "account_id, target_type, target_id, type")
        }
)
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Interaction extends BaseEntity {

    @Column(name = "account_id", nullable = false)
    Long accountId;

    @Column(name = "target_id", nullable = false)
    Long targetId;

    @Enumerated(EnumType.STRING)
    @Column(name = "target_type", nullable = false, length = 30)
    InteractionTargetType targetType;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 30)
    InteractionType type;

    @Column(name = "content", columnDefinition = "TEXT")
    String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    InteractionStatus status = InteractionStatus.ACTIVE;
}
