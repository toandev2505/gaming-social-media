package com.toandev2505.leemed.profile.internal.controller;

import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.profile.dto.CreatorApplicationResponse;
import com.toandev2505.leemed.profile.dto.ReviewCreatorApplicationRequest;
import com.toandev2505.leemed.profile.dto.SubmitCreatorApplicationRequest;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import com.toandev2505.leemed.profile.internal.service.CreatorApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/creator-applications")
@RequiredArgsConstructor
public class CreatorApplicationController {

    private final CreatorApplicationService applicationService;

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CreatorApplicationResponse> submitApplication(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody SubmitCreatorApplicationRequest request
    ) {
        CreatorApplicationResponse response = applicationService.submitApplication(currentUser.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<CreatorApplicationResponse> getMyApplication(
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return applicationService.findLatestMyApplication(currentUser.getId())
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Page<CreatorApplicationResponse>> getApplications(
            @RequestParam(required = false) ApplicationStatus status,
            @PageableDefault(size = 10, sort = "createdAt") Pageable pageable
    ) {
        return ResponseEntity.ok(applicationService.getApplications(status, pageable));
    }

    @PatchMapping("/{applicationId}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CreatorApplicationResponse> reviewApplication(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody ReviewCreatorApplicationRequest request
    ) {
        return ResponseEntity.ok(
                applicationService.reviewApplication(applicationId, currentUser.getId(), request)
        );
    }
}