package com.toandev2505.leemed.wallet.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Builder
@Entity
@Table(name = "wallets")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Wallet extends BaseEntity {

    @Column(name = "account_id", nullable = false, unique = true)
    Long accountId;

    @Column(name = "coin_balance", nullable = false, precision = 19, scale = 2)
    @Builder.Default
    BigDecimal coinBalance = BigDecimal.ZERO;

    @Column(name = "cash_balance", nullable = false, precision = 19, scale = 2)
    @Builder.Default
    BigDecimal cashBalance = BigDecimal.ZERO;
}
