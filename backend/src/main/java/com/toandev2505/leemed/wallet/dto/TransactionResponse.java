package com.toandev2505.leemed.wallet.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.wallet.entity.TransactionStatus;
import com.toandev2505.leemed.wallet.entity.TransactionType;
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
public class TransactionResponse extends BaseDTO {

    Long walletId;
    BigDecimal amount;
    BigDecimal coins;
    TransactionType type;
    TransactionStatus status;
}
