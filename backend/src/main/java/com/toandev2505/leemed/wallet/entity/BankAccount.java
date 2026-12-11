package com.toandev2505.leemed.wallet.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Builder
@Entity
@Table(name = "bank_accounts")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class BankAccount extends BaseEntity {

    @Column(name = "creator_id", nullable = false)
    Long creatorId;

    @Column(name = "bank_name", nullable = false, length = 100)
    String bankName;

    @Column(name = "account_number", nullable = false, length = 50)
    String accountNumber;

    @Column(name = "account_holder_name", nullable = false, length = 120)
    String accountHolderName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    BankAccountStatus status = BankAccountStatus.ACTIVE;
}
