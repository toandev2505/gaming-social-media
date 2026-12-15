package com.toandev2505.leemed.report.mapper;

import com.toandev2505.leemed.report.dto.CreateReportRequest;
import com.toandev2505.leemed.report.dto.ReportTicketResponse;
import com.toandev2505.leemed.report.entity.ReportTicket;
import org.mapstruct.*;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;

@Mapper(componentModel = "spring")
public interface ReportTicketMapper {

    @BeanMapping(builder = @Builder(disableBuilder = true))
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "modifiedAt", ignore = true)
    @Mapping(target = "confidenceScore", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "evidenceUrls", source = "evidenceUrls", qualifiedByName = "urlsToText")
    ReportTicket toEntity(CreateReportRequest request);

    @BeanMapping(builder = @Builder(disableBuilder = true))
    @Mapping(target = "evidenceUrls", source = "evidenceUrls", qualifiedByName = "textToUrls")
    ReportTicketResponse toResponse(ReportTicket entity);

    @Named("urlsToText")
    static String urlsToText(List<String> urls) {
        if (urls == null || urls.isEmpty()) {
            return null;
        }
        List<String> cleaned = urls.stream()
                .filter(u -> u != null && !u.isBlank())
                .map(String::trim)
                .toList();
        return cleaned.isEmpty() ? null : String.join("\n", cleaned);
    }

    @Named("textToUrls")
    static List<String> textToUrls(String raw) {
        if (raw == null || raw.isBlank()) {
            return Collections.emptyList();
        }
        return Arrays.stream(raw.split("\\r?\\n"))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .toList();
    }
}

