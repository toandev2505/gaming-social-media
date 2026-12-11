package com.toandev2505.leemed.wallet.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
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
public class WalletResponse extends BaseDTO {

    Long accountId;
    BigDecimal coinBalance;
    BigDecimal cashBalance;
}
