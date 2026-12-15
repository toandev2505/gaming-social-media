package com.toandev2505.leemed.report.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.report.entity.ReportStatus;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ReportTicketResponse extends BaseDTO {

    Long targetId;
    ReportTargetType targetType;
    String reason;
    List<String> evidenceUrls;
    Double confidenceScore;
    ReportStatus status;
}
