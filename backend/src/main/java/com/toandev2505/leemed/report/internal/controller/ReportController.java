package com.toandev2505.leemed.report.internal.controller;

import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.report.dto.CreateReportRequest;
import com.toandev2505.leemed.report.dto.ReportTicketResponse;
import com.toandev2505.leemed.report.dto.UpdateReportStatusRequest;
import com.toandev2505.leemed.report.entity.ReportStatus;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.internal.service.ReportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    public ResponseEntity<ReportTicketResponse> createReport(
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody CreateReportRequest request
    ) {
        Long accountId = requireAccountId(principal);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.createReport(accountId, request));
    }

    @GetMapping("/me")
    public ResponseEntity<Page<ReportTicketResponse>> getMyReports(
            @AuthenticationPrincipal Object principal,
            Pageable pageable
    ) {
        Long accountId = requireAccountId(principal);
        return ResponseEntity.ok(reportService.getMyReports(accountId, pageable));
    }

    @GetMapping("/{reportId}")
    public ResponseEntity<ReportTicketResponse> getReportById(
            @PathVariable Long reportId,
            @AuthenticationPrincipal Object principal
    ) {
        Long accountId = requireAccountId(principal);
        boolean isAdmin = hasAdminRole(principal);
        return ResponseEntity.ok(reportService.getReportById(reportId, accountId, isAdmin));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<ReportTicketResponse>> getReports(
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(required = false) ReportTargetType targetType,
            @RequestParam(required = false) Long targetId,
            Pageable pageable
    ) {
        return ResponseEntity.ok(reportService.getReports(status, targetType, targetId, pageable));
    }

    @PatchMapping("/{reportId}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ReportTicketResponse> updateReportStatus(
            @PathVariable Long reportId,
            @Valid @RequestBody UpdateReportStatusRequest request
    ) {
        return ResponseEntity.ok(reportService.updateReportStatus(reportId, request));
    }

    private Long requireAccountId(Object principal) {
        if (principal instanceof CustomUserDetails user) {
            return user.getId(); // đổi sang user.getAccountId() nếu getter của bạn tên vậy
        }
        if (principal instanceof Long id) {
            return id;
        }
        if (principal instanceof String s && !s.isBlank()) {
            return Long.parseLong(s.trim());
        }
        throw new IllegalStateException("Chưa xác thực người dùng");
    }

    private boolean hasAdminRole(Object principal) {
        if (principal instanceof CustomUserDetails user) {
            user.getAuthorities();
            return user.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()) || "ADMIN".equals(a.getAuthority()));
        }
        return false;
    }
}
