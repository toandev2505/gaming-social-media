package com.toandev2505.leemed.interaction.dto;

import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreateCommentRequest {

    @NotNull(message = "Loại nội dung không được để trống")
    private InteractionTargetType targetType;

    @NotNull(message = "ID nội dung không được để trống")
    private Long targetId;

    @NotBlank(message = "Nội dung bình luận không được để trống")
    @Size(max = 2000, message = "Bình luận tối đa 2.000 ký tự")
    private String content;
}
