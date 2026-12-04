package com.toandev2505.leemed.profile.internal.service;

import com.toandev2505.leemed.profile.dto.CreatorApplicationResponse;
import com.toandev2505.leemed.profile.dto.ReviewCreatorApplicationRequest;
import com.toandev2505.leemed.profile.dto.SubmitCreatorApplicationRequest;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CreatorApplicationService {

    CreatorApplicationResponse submitApplication(Long accountId, SubmitCreatorApplicationRequest request);
    CreatorApplicationResponse getLatestMyApplication(Long accountId);
    Page<CreatorApplicationResponse> getApplications(ApplicationStatus status, Pageable pageable);
    CreatorApplicationResponse reviewApplication(Long applicationId, Long adminAccountId, ReviewCreatorApplicationRequest request);
}
