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
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ReportTicketResponse> createReport(
            Authentication authentication,
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody CreateReportRequest request
    ) {
        Long accountId = requireAccountId(principal, authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.createReport(accountId, request));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Page<ReportTicketResponse>> getMyReports(
            Authentication authentication,
            @AuthenticationPrincipal Object principal,
            Pageable pageable
    ) {
        Long accountId = requireAccountId(principal, authentication);
        return ResponseEntity.ok(reportService.getMyReports(accountId, pageable));
    }

    @GetMapping("/{reportId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ReportTicketResponse> getReportById(
            @PathVariable Long reportId,
            Authentication authentication,
            @AuthenticationPrincipal Object principal
    ) {
        Long accountId = requireAccountId(principal, authentication);
        boolean isAdmin = hasAdminRole(authentication, principal);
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

    private Long requireAccountId(Object principal, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            throw new AuthenticationCredentialsNotFoundException("Chưa xác thực người dùng");
        }
        if (principal instanceof CustomUserDetails user) {
            return user.getId(); // đổi sang user.getAccountId() nếu getter của bạn tên vậy
        }
        if (principal instanceof Long id && id > 0) {
            return id;
        }
        if (principal instanceof String s && s.trim().matches("\\d+")) {
            return Long.parseLong(s.trim());
        }
        throw new AuthenticationCredentialsNotFoundException("Principal không hợp lệ");
    }

    private boolean hasAdminRole(Authentication authentication, Object principal) {
        if (authentication != null && authentication.getAuthorities() != null) {
            boolean matchAuth = authentication.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()) || "ADMIN".equals(a.getAuthority()));
            if (matchAuth) {
                return true;
            }
        }
        if (principal instanceof CustomUserDetails user && user.getAuthorities() != null) {
            return user.getAuthorities().stream()
                    .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()) || "ADMIN".equals(a.getAuthority()));
        }
        return false;
    }
}

