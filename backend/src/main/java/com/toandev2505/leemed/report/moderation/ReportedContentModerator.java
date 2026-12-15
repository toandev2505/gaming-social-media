package com.toandev2505.leemed.report.moderation;

import com.toandev2505.leemed.report.entity.ReportTargetType;

public interface ReportedContentModerator {

    boolean supports(ReportTargetType targetType);

    void banTarget(Long targetId, String reason);

    void restoreTarget(Long targetId, String reason);
}
