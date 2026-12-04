package com.toandev2505.leemed.profile.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ReviewCreatorApplicationRequest {

    @NotNull(message = "Quyết định xét duyệt không được để trống")
    Boolean approved; // true = APPROVED, false = REJECTED

    @Size(max = 500, message = "Lý do từ chối tối đa 500 ký tự")
    String rejectionReason;
}
