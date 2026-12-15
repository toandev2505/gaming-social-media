package com.toandev2505.leemed.report.dto;

import com.toandev2505.leemed.report.entity.ReportStatus;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class UpdateReportStatusRequest {

    @NotNull(message = "Trạng thái báo cáo không được để trống")
    ReportStatus status;

    @DecimalMin(value = "0.0", message = "confidenceScore tối thiểu là 0.0")
    @DecimalMax(value = "1.0", message = "confidenceScore tối đa là 1.0")
    Double confidenceScore;
}
