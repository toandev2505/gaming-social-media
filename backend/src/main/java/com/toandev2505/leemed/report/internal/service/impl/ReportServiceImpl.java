package com.toandev2505.leemed.report.internal.service.impl;

import com.toandev2505.leemed.report.dto.CreateReportRequest;
import com.toandev2505.leemed.report.dto.ReportTicketResponse;
import com.toandev2505.leemed.report.dto.UpdateReportStatusRequest;
import com.toandev2505.leemed.report.entity.ReportStatus;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.entity.ReportTicket;
import com.toandev2505.leemed.report.internal.repository.ReportTicketRepository;
import com.toandev2505.leemed.report.internal.service.ReportService;
import com.toandev2505.leemed.report.mapper.ReportTicketMapper;
import com.toandev2505.leemed.report.moderation.ReportedContentModerator;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportServiceImpl implements ReportService {

    private final ReportTicketRepository reportTicketRepository;
    private final ReportTicketMapper reportTicketMapper;
    private final List<ReportedContentModerator> contentModerators;

    @Override
    @Transactional
    public ReportTicketResponse createReport(Long reporterId, CreateReportRequest request) {
        if (reporterId == null) {
            throw new IllegalArgumentException("reporterId không được để trống");
        }
        if (request.getTargetType() == ReportTargetType.ACCOUNT
                && reporterId.equals(request.getTargetId())) {
            throw new IllegalArgumentException("Không thể tự báo cáo chính tài khoản của bạn");
        }

        boolean duplicated = reportTicketRepository.existsByReporterIdAndTargetTypeAndTargetIdAndStatusIn(
                reporterId,
                request.getTargetType(),
                request.getTargetId(),
                List.of(ReportStatus.PENDING, ReportStatus.REVIEWING)
        );
        if (duplicated) {
            throw new IllegalStateException("Bạn đã gửi báo cáo cho đối tượng này và đang chờ xử lý");
        }

        ReportTicket ticket = reportTicketMapper.toEntity(request);
        ticket.setId(null); // Luôn tạo mới
        ticket.setReporterId(reporterId);
        ticket.setStatus(ReportStatus.PENDING);

        ReportTicket saved = reportTicketRepository.save(ticket);
        return reportTicketMapper.toResponse(saved);
    }

    //support AI
    @Override
    @Transactional
    public ReportTicketResponse createSystemReport(
            Long reporterId,
            Long targetId,
            ReportTargetType targetType,
            String reason,
            Double confidenceScore,
            String evidenceUrls
    ) {
        if (reporterId == null) {
            throw new IllegalArgumentException("reporterId hệ thống không được để trống");
        }

        ReportTicket ticket = reportTicketRepository
                .findFirstByTargetTypeAndTargetIdAndStatusInOrderByCreatedAtDesc(
                        targetType,
                        targetId,
                        List.of(ReportStatus.PENDING, ReportStatus.REVIEWING)
                )
                .orElseGet(() -> ReportTicket.builder()
                        .reporterId(reporterId)
                        .targetId(targetId)
                        .targetType(targetType)
                        .status(ReportStatus.PENDING)
                        .build());

        ticket.setReason(reason);
        if (confidenceScore != null) {
            ticket.setConfidenceScore(confidenceScore);
        }
        if (evidenceUrls != null && !evidenceUrls.isBlank()) {
            ticket.setEvidenceUrls(evidenceUrls);
        }

        ReportTicket saved = reportTicketRepository.save(ticket);
        return reportTicketMapper.toResponse(saved);
    }


    @Override
    @Transactional(readOnly = true)
    public ReportTicketResponse getReportById(Long reportId, Long currentAccountId, boolean isAdmin) {
        ReportTicket ticket = findByIdOrThrow(reportId);
        if (!isAdmin && !ticket.getReporterId().equals(currentAccountId)) {
            throw new AccessDeniedException("Bạn không có quyền xem báo cáo này");
        }
        return reportTicketMapper.toResponse(ticket);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ReportTicketResponse> getMyReports(Long reporterId, Pageable pageable) {
        return reportTicketRepository
                .findAllByReporterIdOrderByCreatedAtDesc(reporterId, pageable)
                .map(reportTicketMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ReportTicketResponse> getReports(
            ReportStatus status,
            ReportTargetType targetType,
            Long targetId,
            Pageable pageable
    ) {
        if (targetType != null && targetId != null) {
            return reportTicketRepository
                    .findAllByTargetTypeAndTargetIdOrderByCreatedAtDesc(targetType, targetId, pageable)
                    .map(reportTicketMapper::toResponse);
        }
        if (status != null) {
            return reportTicketRepository
                    .findAllByStatusOrderByCreatedAtDesc(status, pageable)
                    .map(reportTicketMapper::toResponse);
        }
        return reportTicketRepository.findAll(pageable).map(reportTicketMapper::toResponse);
    }

    @Override
    @Transactional
    public ReportTicketResponse updateReportStatus(Long reportId, UpdateReportStatusRequest request) {
        ReportTicket ticket = findByIdOrThrow(reportId);
        ReportStatus previousStatus = ticket.getStatus();
        ReportStatus newStatus = request.getStatus();

        ticket.setStatus(newStatus);
        if (request.getConfidenceScore() != null) {
            ticket.setConfidenceScore(request.getConfidenceScore());
        }

        if (previousStatus != newStatus) {
            if (isApprovedStatus(newStatus)) {
                moderateTarget(ticket, true);
            } else if (isApprovedStatus(previousStatus) && isRejectedStatus(newStatus)) {
                moderateTarget(ticket, false);
            }
        }

        return reportTicketMapper.toResponse(reportTicketRepository.save(ticket));
    }

    private boolean isApprovedStatus(ReportStatus status) {
        return status == ReportStatus.RESOLVED;
    }

    private boolean isRejectedStatus(ReportStatus status) {
        return status == ReportStatus.REJECTED;
    }

    private void moderateTarget(ReportTicket ticket, boolean ban) {
        ReportedContentModerator moderator = contentModerators.stream()
                .filter(m -> m.supports(ticket.getTargetType()))
                .findFirst()
                .orElseThrow(() -> new IllegalStateException(
                        "Chưa có moderator cho loại: " + ticket.getTargetType()));

        if (ban) {
            moderator.banTarget(ticket.getTargetId(), ticket.getReason());
        } else {
            moderator.restoreTarget(ticket.getTargetId(), ticket.getReason());
        }
    }

    private ReportTicket findByIdOrThrow(Long reportId) {
        return reportTicketRepository.findById(reportId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy báo cáo với id: " + reportId));
    }
}
