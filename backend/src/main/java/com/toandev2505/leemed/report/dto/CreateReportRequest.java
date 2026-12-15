package com.toandev2505.leemed.report.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreateReportRequest {

    @NotNull(message = "targetId không được để trống")
    Long targetId;

    @NotNull(message = "targetType không được để trống")
    ReportTargetType targetType;

    @NotBlank(message = "Lý do báo cáo không được để trống")
    @Size(max = 1000, message = "Lý do báo cáo tối đa 1000 ký tự")
    String reason;

    List<String> evidenceUrls;
}
