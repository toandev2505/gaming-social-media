package com.toandev2505.leemed.category.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreateGameCategoryRequest {

    @NotBlank(message = "Tên danh mục game không được để trống")
    @Size(max = 100, message = "Tên danh mục game tối đa 100 ký tự")
    String name;

    @Size(max = 120, message = "Slug tối đa 120 ký tự")
    String slug;

    @Size(max = 500, message = "Icon URL tối đa 500 ký tự")
    String iconUrl;

    @Builder.Default
    boolean status = true;
}
