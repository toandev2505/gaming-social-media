package com.toandev2505.leemed.post.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreatePostRequest {

    @NotBlank(message = "Nội dung bài viết không được để trống")
    @Size(max = 10000, message = "Nội dung bài viết tối đa 10.000 ký tự")
    String content;

    @Size(max = 10, message = "Chỉ được đính kèm tối đa 10 media")
    List<String> mediaUrls;
}
