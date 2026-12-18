package com.toandev2505.leemed.moderation.service;

import com.toandev2505.leemed.moderation.client.ModerationClient;
import com.toandev2505.leemed.moderation.dto.ModerateResponse;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.internal.service.ReportService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.function.Consumer;

@Service
@RequiredArgsConstructor
@Slf4j
public class ContentModerationFacade {

    private final ModerationClient moderationClient;
    private final ReportService reportService;

    @Value("${app.moderation.system-reporter-id}")
    private Long systemReporterId;

    public ModerationOutcome moderateAndReport(
            String sourceType,
            String text,
            Long targetId,
            ReportTargetType targetType,
            String evidenceUrl,
            Consumer<ModerateResponse> onBlock
    ) {
        Optional<ModerateResponse> modOpt = moderationClient.moderate(sourceType, text);

        if (modOpt.isEmpty()) {
            reportService.createSystemReport(
                    systemReporterId,
                    targetId,
                    targetType,
                    "[AI FALLBACK] Không gọi được dịch vụ kiểm duyệt, cần admin kiểm tra",
                    null,
                    evidenceUrl
            );
            return ModerationOutcome.FALLBACK;
        }

        ModerateResponse mod = modOpt.get();
        String action = mod.action() != null ? mod.action().trim().toUpperCase() : "ALLOW";

        switch (action) {
            case "BLOCK" -> {
                if (onBlock != null) {
                    onBlock.accept(mod);
                }
                reportService.createSystemReport(
                        systemReporterId,
                        targetId,
                        targetType,
                        String.format("[AI BLOCK] Nhãn: %s | Nội dung: %s", mod.label(), abbreviate(text, 200)),
                        mod.confidence(),
                        evidenceUrl
                );
                return ModerationOutcome.BLOCK;
            }
            case "REVIEW" -> {
                reportService.createSystemReport(
                        systemReporterId,
                        targetId,
                        targetType,
                        String.format("[AI REVIEW] Nhãn: %s | Nội dung: %s", mod.label(), abbreviate(text, 200)),
                        mod.confidence(),
                        evidenceUrl
                );
                return ModerationOutcome.REVIEW;
            }
            default -> {
                return ModerationOutcome.ALLOW;
            }
        }
    }

    private String abbreviate(String text, int maxLen) {
        if (text == null) return "";
        String normalized = text.replaceAll("\\s+", " ").trim();
        return normalized.length() <= maxLen ? normalized : normalized.substring(0, maxLen) + "...";
    }

    public enum ModerationOutcome {
        ALLOW,
        REVIEW,
        BLOCK,
        FALLBACK
    }
}
