package com.toandev2505.leemed.profile.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SubmitCreatorApplicationRequest {

    @NotBlank(message = "Tên kênh dự kiến không được để trống")
    @Size(max = 120)
    String desiredChannelName;

    @NotBlank(message = "Handle kênh không được để trống")
    @Pattern(regexp = "^@[a-zA-Z0-9._]{3,30}$", message = "Handle phải bắt đầu bằng @ và dài 3-30 ký tự (chữ, số, ., _)")
    String desiredHandle;

    @Size(max = 1000)
    String channelDescription;

    Long primaryGameCategoryId;

    @NotBlank(message = "Họ tên thật không được để trống")
    @Size(max = 120)
    String fullName;

    @Size(max = 20)
    String contactPhone;

    String portfolioLinks;

    @Size(max = 1000)
    String reasonToJoin;

    @AssertTrue(message = "Bạn cần đồng ý với điều khoản dành cho Creator")
    boolean agreedToTerms;
}
