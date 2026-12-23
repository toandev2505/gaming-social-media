package com.toandev2505.leemed.profile.internal.service;

import com.toandev2505.leemed.profile.dto.CreatorApplicationResponse;
import com.toandev2505.leemed.profile.dto.ReviewCreatorApplicationRequest;
import com.toandev2505.leemed.profile.dto.SubmitCreatorApplicationRequest;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface CreatorApplicationService {

    CreatorApplicationResponse submitApplication(Long accountId, SubmitCreatorApplicationRequest request);

    @Transactional(readOnly = true)
    Optional<CreatorApplicationResponse> findLatestMyApplication(Long accountId);

    CreatorApplicationResponse getLatestMyApplication(Long accountId);
    Page<CreatorApplicationResponse> getApplications(ApplicationStatus status, Pageable pageable);
    CreatorApplicationResponse reviewApplication(Long applicationId, Long adminAccountId, ReviewCreatorApplicationRequest request);
}
