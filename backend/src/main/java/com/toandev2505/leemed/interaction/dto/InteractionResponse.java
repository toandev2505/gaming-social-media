package com.toandev2505.leemed.interaction.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.interaction.entity.InteractionStatus;
import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import com.toandev2505.leemed.interaction.entity.InteractionType;
import lombok.*;
import lombok.experimental.FieldDefaults;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class InteractionResponse extends BaseDTO {

    private Long accountId;
    private Long targetId;
    private InteractionTargetType targetType;
    private InteractionType type;
    private String content;
    private InteractionStatus status;
}
