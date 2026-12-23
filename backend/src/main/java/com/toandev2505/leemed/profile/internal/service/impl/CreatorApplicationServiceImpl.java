package com.toandev2505.leemed.profile.internal.service.impl;

import com.toandev2505.leemed.account.entity.Account;
import com.toandev2505.leemed.account.entity.AccountRole;
import com.toandev2505.leemed.account.internal.repository.AccountRepository;
import com.toandev2505.leemed.profile.dto.CreatorApplicationResponse;
import com.toandev2505.leemed.profile.dto.ReviewCreatorApplicationRequest;
import com.toandev2505.leemed.profile.dto.SubmitCreatorApplicationRequest;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import com.toandev2505.leemed.profile.entity.CreatorApplication;
import com.toandev2505.leemed.profile.entity.Profile;
import com.toandev2505.leemed.profile.internal.repository.CreatorApplicationRepository;
import com.toandev2505.leemed.profile.internal.repository.ProfileRepository;
import com.toandev2505.leemed.profile.internal.service.CreatorApplicationService;
import com.toandev2505.leemed.profile.mapper.CreatorApplicationMapper;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CreatorApplicationServiceImpl implements CreatorApplicationService {

    private final CreatorApplicationRepository applicationRepository;
    private final ProfileRepository profileRepository;
    private final AccountRepository accountRepository;
    private final CreatorApplicationMapper creatorApplicationMapper;

    @Override
    @Transactional
    public CreatorApplicationResponse submitApplication(Long accountId, SubmitCreatorApplicationRequest request) {
        if (!request.isAgreedToTerms()) {
            throw new IllegalArgumentException("Bạn cần đồng ý điều khoản Creator trước khi gửi đơn");
        }

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy tài khoản"));
        if (account.getRole() == AccountRole.CREATOR) {
            throw new IllegalStateException("Tài khoản này đã là Creator");
        }
        if (applicationRepository.existsByAccountIdAndStatus(accountId, ApplicationStatus.PENDING)) {
            throw new IllegalStateException("Bạn đang có một đơn đăng ký chờ xét duyệt");
        }

        String normalizedHandle = normalizeHandle(request.getDesiredHandle());
        if (normalizedHandle == null || normalizedHandle.length() <= 1) {
            throw new IllegalArgumentException("Handle kênh không hợp lệ");
        }

        String desiredName = trimToNull(request.getDesiredChannelName());
        if (desiredName == null) {
            throw new IllegalArgumentException("Tên kênh không được để trống");
        }

        if (applicationRepository.existsByDesiredHandleIgnoreCaseAndStatus(normalizedHandle, ApplicationStatus.PENDING)
                || profileRepository.existsByDisplayNameIgnoreCase(desiredName)) {
            throw new IllegalArgumentException("Tên kênh hoặc handle này đang được sử dụng hoặc chờ duyệt");
        }

        CreatorApplication application = CreatorApplication.builder()
                .accountId(accountId)
                .desiredChannelName(desiredName)
                .desiredHandle(normalizedHandle)
                .channelDescription(trimToNull(request.getChannelDescription()))
                .portfolioLinks(trimToNull(request.getPortfolioLinks()))
                .agreedToTerms(true)
                .status(ApplicationStatus.PENDING)
                .build();

        return creatorApplicationMapper.toResponse(applicationRepository.save(application));
    }

    @Transactional(readOnly = true)
    @Override
    public Optional<CreatorApplicationResponse> findLatestMyApplication(Long accountId) {
        return applicationRepository.findFirstByAccountIdOrderByCreatedAtDesc(accountId)
                .map(creatorApplicationMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public CreatorApplicationResponse getLatestMyApplication(Long accountId) {
        return findLatestMyApplication(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Bạn chưa gửi đơn đăng ký Creator nào"));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CreatorApplicationResponse> getApplications(ApplicationStatus status, Pageable pageable) {
        Page<CreatorApplication> page = (status != null)
                ? applicationRepository.findByStatus(status, pageable)
                : applicationRepository.findAll(pageable);
        return page.map(creatorApplicationMapper::toResponse);
    }

    @Override
    @Transactional
    public CreatorApplicationResponse reviewApplication(
            Long applicationId,
            Long adminAccountId,
            ReviewCreatorApplicationRequest request
    ) {
        CreatorApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy đơn đăng ký Creator"));

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new IllegalStateException("Đơn đăng ký này đã được xử lý trước đó");
        }

        application.setReviewedAt(LocalDateTime.now());

        if (Boolean.TRUE.equals(request.getApproved())) {
            String desiredName = trimToNull(application.getDesiredChannelName());
            if (desiredName != null
                    && profileRepository.existsByDisplayNameIgnoreCaseAndAccountIdNot(desiredName, application.getAccountId())) {
                throw new IllegalStateException("Tên kênh đã được sử dụng bởi tài khoản khác");
            }

            application.setStatus(ApplicationStatus.APPROVED);
            application.setRejectionReason(null);

            Account account = accountRepository.findById(application.getAccountId())
                    .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy tài khoản nộp đơn"));
            account.setRole(AccountRole.CREATOR);

            Profile profile = profileRepository.findByAccountId(application.getAccountId())
                    .orElseGet(() -> Profile.builder()
                            .accountId(application.getAccountId())
                            .displayName(desiredName != null ? desiredName : account.getUsername())
                            .followerCount(0L)
                            .followingCount(0L)
                            .build());

            if (desiredName != null) {
                profile.setDisplayName(desiredName);
            }
            if (profile.getBio() == null && application.getChannelDescription() != null) {
                profile.setBio(application.getChannelDescription());
            }
            if (profile.getSocialLinks() == null && application.getPortfolioLinks() != null) {
                profile.setSocialLinks(application.getPortfolioLinks());
            }
            profileRepository.save(profile);
        } else {
            String reason = trimToNull(request.getRejectionReason());
            if (reason == null) {
                throw new IllegalArgumentException("Vui lòng nhập lý do từ chối đơn đăng ký");
            }
            application.setStatus(ApplicationStatus.REJECTED);
            application.setRejectionReason(reason);
        }

        return creatorApplicationMapper.toResponse(applicationRepository.save(application));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String normalizeHandle(String rawHandle) {
        String cleaned = trimToNull(rawHandle);
        if (cleaned == null) {
            return null;
        }
        String lower = cleaned.toLowerCase(Locale.ROOT);
        return lower.startsWith("@") ? lower : "@" + lower;
    }
}