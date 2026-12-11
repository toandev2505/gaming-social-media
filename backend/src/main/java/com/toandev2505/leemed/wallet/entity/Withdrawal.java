package com.toandev2505.leemed.wallet.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Builder
@Entity
@Table(name = "withdrawals")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Withdrawal extends BaseEntity {

    @Column(name = "creator_id", nullable = false)
    Long creatorId;

    @Column(name = "bank_account_id", nullable = false)
    Long bankAccountId;

    @Column(nullable = false, precision = 19, scale = 2)
    BigDecimal amount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    WithdrawalStatus status = WithdrawalStatus.PENDING;

    @Column(name = "rejection_reason", length = 255)
    String rejectionReason;
}
