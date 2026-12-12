package com.toandev2505.leemed.profile.internal.service;

import com.toandev2505.leemed.profile.dto.FollowResponse;
import com.toandev2505.leemed.profile.dto.FollowUserItemResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface FollowService {

    FollowResponse follow(Long currentAccountId, Long targetAccountId);

    FollowResponse unfollow(Long currentAccountId, Long targetAccountId);

    Page<FollowUserItemResponse> getFollowing(Long targetAccountId, Long currentAccountId, Pageable pageable);

    Page<FollowUserItemResponse> getFollowers(Long targetAccountId, Long currentAccountId, Pageable pageable);
}
