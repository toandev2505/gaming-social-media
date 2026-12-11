package com.toandev2505.leemed.wallet.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.wallet.entity.WithdrawalStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class WithdrawalResponse extends BaseDTO {

    Long creatorId;
    Long bankAccountId;
    BigDecimal amount;
    WithdrawalStatus status;
    String rejectionReason;
}
