package com.toandev2505.leemed.livestream.dto;

import com.toandev2505.leemed.livestream.entity.LivestreamStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UpdateLivestreamRoomRequest {

    @NotBlank(message = "Tiêu đề phòng livestream không được để trống")
    @Size(max = 255, message = "Tiêu đề tối đa 255 ký tự")
    String title;

    @Size(max = 500, message = "Thumbnail URL tối đa 500 ký tự")
    String thumbnailUrl;

    @Size(max = 500, message = "VOD URL tối đa 500 ký tự")
    String vodUrl;

    LivestreamStatus status;
}
