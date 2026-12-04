package com.toandev2505.leemed.profile.internal.service.impl;

import com.toandev2505.leemed.account.entity.Account;
import com.toandev2505.leemed.account.entity.AccountRole;
import com.toandev2505.leemed.account.internal.repository.AccountRepository;
import com.toandev2505.leemed.profile.dto.CreatorApplicationResponse;
import com.toandev2505.leemed.profile.dto.ReviewCreatorApplicationRequest;
import com.toandev2505.leemed.profile.dto.SubmitCreatorApplicationRequest;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import com.toandev2505.leemed.profile.entity.ChannelStatus;
import com.toandev2505.leemed.profile.entity.CreatorApplication;
import com.toandev2505.leemed.profile.entity.CreatorChannel;
import com.toandev2505.leemed.profile.internal.repository.CreatorApplicationRepository;
import com.toandev2505.leemed.profile.internal.repository.CreatorChannelRepository;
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

@Service
@RequiredArgsConstructor
public class CreatorApplicationServiceImpl implements CreatorApplicationService {

    private final CreatorApplicationRepository applicationRepository;
    private final CreatorChannelRepository channelRepository;
    private final AccountRepository accountRepository;
    private final CreatorApplicationMapper creatorApplicationMapper;

    @Override
    @Transactional
    public CreatorApplicationResponse submitApplication(Long accountId, SubmitCreatorApplicationRequest request) {
        if (channelRepository.existsByAccountId(accountId)) {
            throw new IllegalStateException("Tài khoản này đã có kênh Creator");
        }
        if (applicationRepository.existsByAccountIdAndStatus(accountId, ApplicationStatus.PENDING)) {
            throw new IllegalStateException("Bạn đang có một đơn đăng ký chờ xét duyệt");
        }

        String normalizedHandle = request.getDesiredHandle().trim().toLowerCase(Locale.ROOT);
        if (channelRepository.existsByHandleIgnoreCase(normalizedHandle)
                || applicationRepository.existsByDesiredHandleIgnoreCaseAndStatus(normalizedHandle, ApplicationStatus.PENDING)) {
            throw new IllegalArgumentException("Handle kênh này đã có người sử dụng hoặc đang chờ duyệt");
        }

        CreatorApplication application = CreatorApplication.builder()
                .accountId(accountId)
                .desiredChannelName(request.getDesiredChannelName().trim())
                .desiredHandle(normalizedHandle)
                .channelDescription(request.getChannelDescription() != null ? request.getChannelDescription().trim() : null)
                .primaryGameCategoryId(request.getPrimaryGameCategoryId())
                .fullName(request.getFullName().trim())
                .contactPhone(request.getContactPhone() != null ? request.getContactPhone().trim() : null)
                .portfolioLinks(request.getPortfolioLinks())
                .reasonToJoin(request.getReasonToJoin())
                .agreedToTerms(request.isAgreedToTerms())
                .status(ApplicationStatus.PENDING)
                .build();

        return creatorApplicationMapper.toResponse(applicationRepository.save(application));
    }

    @Override
    @Transactional(readOnly = true)
    public CreatorApplicationResponse getLatestMyApplication(Long accountId) {
        CreatorApplication application = applicationRepository.findFirstByAccountIdOrderByCreatedAtDesc(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Bạn chưa gửi đơn đăng ký Creator nào"));
        return creatorApplicationMapper.toResponse(application);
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
    public CreatorApplicationResponse reviewApplication(Long applicationId, Long adminAccountId, ReviewCreatorApplicationRequest request) {
        CreatorApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy đơn đăng ký Creator"));

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new IllegalStateException("Đơn đăng ký này đã được xử lý trước đó");
        }

        application.setReviewedAt(LocalDateTime.now());

        if (Boolean.TRUE.equals(request.getApproved())) {
            if (channelRepository.existsByHandleIgnoreCase(application.getDesiredHandle())) {
                throw new IllegalStateException("Handle kênh đã bị đăng ký trước khi đơn này được duyệt");
            }

            application.setStatus(ApplicationStatus.APPROVED);
            application.setRejectionReason(null);

            // 1. Tạo kênh chính thức cho Creator
            CreatorChannel channel = CreatorChannel.builder()
                    .accountId(application.getAccountId())
                    .channelName(application.getDesiredChannelName())
                    .handle(application.getDesiredHandle())
                    .description(application.getChannelDescription())
                    .followerCount(0L)
                    .verificationStatus(ChannelStatus.APPROVED)
                    .build();
            channelRepository.save(channel);

            // 2. Nâng quyền Account sang CREATOR
            Account account = accountRepository.findById(application.getAccountId())
                    .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy tài khoản nộp đơn"));
            account.setRole(AccountRole.CREATOR); // Nếu role của bạn là Enum Role, đổi thành Role.CREATOR
            accountRepository.save(account);
        } else {
            if (request.getRejectionReason() == null || request.getRejectionReason().isBlank()) {
                throw new IllegalArgumentException("Vui lòng nhập lý do từ chối đơn đăng ký");
            }
            application.setStatus(ApplicationStatus.REJECTED);
            application.setRejectionReason(request.getRejectionReason().trim());
        }

        return creatorApplicationMapper.toResponse(applicationRepository.save(application));
    }
}
