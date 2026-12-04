package com.toandev2505.leemed.interaction.dto;

import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ShareRequest {

    @NotNull(message = "Loại nội dung không được để trống")
    InteractionTargetType targetType;

    @NotNull(message = "ID nội dung không được để trống")
    Long targetId;

    @Size(max = 500, message = "Ghi chú chia sẻ tối đa 500 ký tự")
    String content;
}
