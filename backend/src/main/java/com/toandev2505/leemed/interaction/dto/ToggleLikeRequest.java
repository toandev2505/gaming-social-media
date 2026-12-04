package com.toandev2505.leemed.interaction.dto;

import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ToggleLikeRequest {

    @NotNull(message = "Loại nội dung không được để trống")
    InteractionTargetType targetType;

    @NotNull(message = "ID nội dung không được để trống")
    Long targetId;
}
