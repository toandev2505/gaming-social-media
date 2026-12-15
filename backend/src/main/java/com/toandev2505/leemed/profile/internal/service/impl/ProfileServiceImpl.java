package com.toandev2505.leemed.profile.internal.service.impl;

import com.toandev2505.leemed.account.internal.repository.AccountRepository;
import com.toandev2505.leemed.category.entity.GameCategory;
import com.toandev2505.leemed.category.internal.repository.GameCategoryRepository;
import com.toandev2505.leemed.profile.dto.ProfileResponse;
import com.toandev2505.leemed.profile.dto.UpdateProfileRequest;
import com.toandev2505.leemed.profile.entity.Profile;
import com.toandev2505.leemed.profile.internal.repository.ProfileRepository;
import com.toandev2505.leemed.profile.internal.service.ProfileService;
import com.toandev2505.leemed.profile.mapper.ProfileMapper;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileServiceImpl implements ProfileService {

    private final ProfileRepository profileRepository;
    private final AccountRepository accountRepository;
    private final GameCategoryRepository gameCategoryRepository;
    private final ProfileMapper profileMapper;

    @Override
    @Transactional
    public ProfileResponse getMyProfile(Long accountId) {
        Profile profile = getOrCreateProfile(accountId);
        return toProfileResponse(profile);
    }

    @Override
    @Transactional
    public ProfileResponse updateMyProfile(Long accountId, UpdateProfileRequest request) {
        Profile profile = getOrCreateProfile(accountId);

        profile.setDisplayName(request.getDisplayName().trim());
        profile.setAvatarUrl(request.getAvatarUrl() != null ? request.getAvatarUrl().trim() : null);
        profile.setBio(request.getBio() != null ? request.getBio().trim() : null);
        profile.setSocialLinks(request.getSocialLinks());

        if (request.getFavoriteGameIds() != null) {
            if (request.getFavoriteGameIds().isEmpty()) {
                profile.getFavoriteGames().clear();
            } else {
                List<GameCategory> games = gameCategoryRepository.findAllById(request.getFavoriteGameIds());
                if (games.size() != request.getFavoriteGameIds().size()) {
                    throw new IllegalArgumentException("Danh sách game yêu thích chứa ID không tồn tại");
                }
                profile.getFavoriteGames().clear();
                profile.getFavoriteGames().addAll(games);
            }
        }

        Profile saved = profileRepository.save(profile);
        return toProfileResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public ProfileResponse getProfileByUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Username không được để trống");
        }

        String normalizedUsername = username.trim();
        Long accountId = accountRepository.findIdByUsernameIgnoreCase(normalizedUsername)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy tài khoản với username: " + normalizedUsername));

        Profile profile = profileRepository.findByAccountId(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy hồ sơ với accountId: " + accountId));

        ProfileResponse response = profileMapper.toResponse(profile);
        response.setUsername(normalizedUsername);
        accountRepository.findById(accountId)
                .ifPresent(account -> response.setStatus(account.getStatus()));
        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public ProfileResponse getProfileByAccountId(Long accountId) {
        if (accountId == null) {
            throw new IllegalArgumentException("accountId không được để trống");
        }

        Profile profile = profileRepository.findByAccountId(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy hồ sơ người dùng với accountId: " + accountId));

        return toProfileResponse(profile);
    }

    private Profile getOrCreateProfile(Long accountId) {
        return profileRepository.findByAccountId(accountId)
                .orElseGet(() -> profileRepository.save(
                        Profile.builder()
                                .accountId(accountId)
                                .displayName("User #" + accountId)
                                .build()
                ));
    }

    private ProfileResponse toProfileResponse(Profile profile) {
        ProfileResponse response = profileMapper.toResponse(profile);
        if (profile.getAccountId() != null) {
            accountRepository.findById(profile.getAccountId()).ifPresent(account -> {
                response.setUsername(account.getUsername());
                response.setStatus(account.getStatus());
            });
        }
        return response;
    }
}

