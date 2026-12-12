package com.toandev2505.leemed.profile.internal.service.impl;

import com.toandev2505.leemed.account.internal.repository.AccountRepository;
import com.toandev2505.leemed.profile.dto.FollowResponse;
import com.toandev2505.leemed.profile.dto.FollowUserItemResponse;
import com.toandev2505.leemed.profile.entity.Follow;
import com.toandev2505.leemed.profile.entity.Profile;
import com.toandev2505.leemed.profile.internal.repository.FollowRepository;
import com.toandev2505.leemed.profile.internal.repository.ProfileRepository;
import com.toandev2505.leemed.profile.internal.service.FollowService;
import com.toandev2505.leemed.profile.mapper.ProfileMapper;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FollowServiceImpl implements FollowService {

    private final FollowRepository followRepository;
    private final ProfileRepository profileRepository;
    private final AccountRepository accountRepository;
    private final ProfileMapper profileMapper;

    @Override
    @Transactional
    public FollowResponse follow(Long currentAccountId, Long targetAccountId) {
        validateTarget(currentAccountId, targetAccountId);

        Profile currentProfile = getOrCreateProfile(currentAccountId);
        Profile targetProfile = getOrCreateProfile(targetAccountId);

        boolean alreadyFollowing = followRepository.existsByFollowerIdAndFollowingId(currentAccountId, targetAccountId);
        if (!alreadyFollowing) {
            followRepository.save(
                    Follow.builder()
                            .followerId(currentAccountId)
                            .followingId(targetAccountId)
                            .build()
            );
            profileRepository.incrementFollowingCount(currentAccountId);
            profileRepository.incrementFollowerCount(targetAccountId);
        }

        Profile updatedCurrent = profileRepository.findByAccountId(currentAccountId).orElse(currentProfile);
        Profile updatedTarget = profileRepository.findByAccountId(targetAccountId).orElse(targetProfile);

        return FollowResponse.builder()
                .followerId(currentAccountId)
                .followingId(targetAccountId)
                .following(true)
                .targetFollowerCount(updatedTarget.getFollowerCount())
                .currentFollowingCount(updatedCurrent.getFollowingCount())
                .build();
    }

    @Override
    @Transactional
    public FollowResponse unfollow(Long currentAccountId, Long targetAccountId) {
        validateTarget(currentAccountId, targetAccountId);

        Profile currentProfile = getOrCreateProfile(currentAccountId);
        Profile targetProfile = getOrCreateProfile(targetAccountId);

        long deleted = followRepository.deleteByFollowerIdAndFollowingId(currentAccountId, targetAccountId);
        if (deleted > 0) {
            profileRepository.decrementFollowingCount(currentAccountId);
            profileRepository.decrementFollowerCount(targetAccountId);
        }

        Profile updatedCurrent = profileRepository.findByAccountId(currentAccountId).orElse(currentProfile);
        Profile updatedTarget = profileRepository.findByAccountId(targetAccountId).orElse(targetProfile);

        return FollowResponse.builder()
                .followerId(currentAccountId)
                .followingId(targetAccountId)
                .following(false)
                .targetFollowerCount(updatedTarget.getFollowerCount())
                .currentFollowingCount(updatedCurrent.getFollowingCount())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<FollowUserItemResponse> getFollowing(Long targetAccountId, Long currentAccountId, Pageable pageable) {
        if (targetAccountId == null) {
            throw new IllegalArgumentException("accountId không được để trống");
        }
        Page<Follow> page = followRepository.findAllByFollowerIdOrderByCreatedAtDesc(targetAccountId, pageable);
        List<Long> userIds = page.getContent().stream()
                .map(Follow::getFollowingId)
                .toList();
        return mapToUserItems(page, userIds, currentAccountId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<FollowUserItemResponse> getFollowers(Long targetAccountId, Long currentAccountId, Pageable pageable) {
        if (targetAccountId == null) {
            throw new IllegalArgumentException("accountId không được để trống");
        }
        Page<Follow> page = followRepository.findAllByFollowingIdOrderByCreatedAtDesc(targetAccountId, pageable);
        List<Long> userIds = page.getContent().stream()
                .map(Follow::getFollowerId)
                .toList();
        return mapToUserItems(page, userIds, currentAccountId);
    }

    private Page<FollowUserItemResponse> mapToUserItems(Page<Follow> page, List<Long> orderedUserIds, Long currentAccountId) {
        if (orderedUserIds.isEmpty()) {
            return Page.empty(page.getPageable());
        }

        Set<Long> idSet = new HashSet<>(orderedUserIds);
        Map<Long, Profile> profileMap = profileRepository.findAll().stream()
                .filter(p -> idSet.contains(p.getAccountId()))
                .collect(Collectors.toMap(Profile::getAccountId, Function.identity(), (a, b) -> a));

        Set<Long> viewerFollowingIds = currentAccountId == null
                ? Collections.emptySet()
                : followRepository.findAllByFollowerIdAndFollowingIdIn(currentAccountId, idSet).stream()
                .map(Follow::getFollowingId)
                .collect(Collectors.toSet());

        List<FollowUserItemResponse> items = orderedUserIds.stream()
                .map(userId -> {
                    Profile profile = profileMap.get(userId);
                    String username = accountRepository.findUsernameById(userId).orElse(null);

                    if (profile != null) {
                        FollowUserItemResponse item = profileMapper.toFollowUserItemResponse(profile);
                        item.setUsername(username);
                        item.setFollowing(viewerFollowingIds.contains(userId));
                        return item;
                    }

                    return FollowUserItemResponse.builder()
                            .accountId(userId)
                            .username(username)
                            .displayName("User #" + userId)
                            .followerCount(0L)
                            .followingCount(0L)
                            .following(viewerFollowingIds.contains(userId))
                            .build();
                })
                .toList();

        return new org.springframework.data.domain.PageImpl<>(items, page.getPageable(), page.getTotalElements());
    }

    private void validateTarget(Long currentAccountId, Long targetAccountId) {
        if (currentAccountId == null || targetAccountId == null) {
            throw new IllegalArgumentException("accountId không được để trống");
        }
        if (currentAccountId.equals(targetAccountId)) {
            throw new IllegalArgumentException("Không thể tự follow/unfollow chính mình");
        }
        if (!accountRepository.existsById(targetAccountId)) {
            throw new EntityNotFoundException("Không tìm thấy tài khoản với id: " + targetAccountId);
        }
    }

    private Profile getOrCreateProfile(Long accountId) {
        return profileRepository.findByAccountId(accountId)
                .orElseGet(() -> profileRepository.save(
                        Profile.builder()
                                .accountId(accountId)
                                .displayName("User #" + accountId)
                                .followerCount(0L)
                                .followingCount(0L)
                                .build()
                ));
    }
}
