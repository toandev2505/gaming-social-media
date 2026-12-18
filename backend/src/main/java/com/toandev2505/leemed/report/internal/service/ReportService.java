package com.toandev2505.leemed.report.internal.service;

import com.toandev2505.leemed.report.dto.CreateReportRequest;
import com.toandev2505.leemed.report.dto.ReportTicketResponse;
import com.toandev2505.leemed.report.dto.UpdateReportStatusRequest;
import com.toandev2505.leemed.report.entity.ReportStatus;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface ReportService {

    ReportTicketResponse createReport(Long reporterId, CreateReportRequest request);

    ReportTicketResponse createSystemReport(
            Long reporterId,
            Long targetId,
            ReportTargetType targetType,
            String reason,
            Double confidenceScore,
            String evidenceUrls
    );

    ReportTicketResponse getReportById(Long reportId, Long currentAccountId, boolean isAdmin);

    Page<ReportTicketResponse> getMyReports(Long reporterId, Pageable pageable);

    Page<ReportTicketResponse> getReports(
            ReportStatus status,
            ReportTargetType targetType,
            Long targetId,
            Pageable pageable
    );

    ReportTicketResponse updateReportStatus(Long reportId, UpdateReportStatusRequest request);
}