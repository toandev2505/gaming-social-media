package com.toandev2505.leemed.wallet.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class TopUpRequest {

    @NotNull
    @Positive
    BigDecimal amount;

    @NotNull
    @Positive
    BigDecimal coins;
}
