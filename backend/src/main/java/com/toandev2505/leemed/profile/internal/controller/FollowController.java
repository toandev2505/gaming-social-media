package com.toandev2505.leemed.profile.internal.controller;

import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.profile.dto.FollowResponse;
import com.toandev2505.leemed.profile.dto.FollowUserItemResponse;
import com.toandev2505.leemed.profile.internal.service.FollowService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/profiles")
@RequiredArgsConstructor
public class FollowController {

    private final FollowService followService;

    @PostMapping("/{targetAccountId}/follow")
    public ResponseEntity<FollowResponse> follow(
            @AuthenticationPrincipal Object principal,
            @PathVariable Long targetAccountId
    ) {
        return ResponseEntity.ok(followService.follow(requireAccountId(principal), targetAccountId));
    }

    @DeleteMapping("/{targetAccountId}/follow")
    public ResponseEntity<FollowResponse> unfollow(
            @AuthenticationPrincipal Object principal,
            @PathVariable Long targetAccountId
    ) {
        return ResponseEntity.ok(followService.unfollow(requireAccountId(principal), targetAccountId));
    }

    @GetMapping("/{accountId}/following")
    public ResponseEntity<Page<FollowUserItemResponse>> getFollowing(
            @PathVariable Long accountId,
            @AuthenticationPrincipal Object principal,
            Pageable pageable
    ) {
        return ResponseEntity.ok(followService.getFollowing(accountId, optionalAccountId(principal), pageable));
    }

    @GetMapping("/{accountId}/followers")
    public ResponseEntity<Page<FollowUserItemResponse>> getFollowers(
            @PathVariable Long accountId,
            @AuthenticationPrincipal Object principal,
            Pageable pageable
    ) {
        return ResponseEntity.ok(followService.getFollowers(accountId, optionalAccountId(principal), pageable));
    }

    private Long requireAccountId(Object principal) {
        Long id = optionalAccountId(principal);
        if (id == null) {
            throw new IllegalStateException("Chưa xác thực người dùng");
        }
        return id;
    }

    private Long optionalAccountId(Object principal) {
        if (principal == null) {
            return null;
        }
        if (principal instanceof CustomUserDetails user) {
            return user.getId(); // đổi sang getAccountId() nếu getter tên vậy
        }
        if (principal instanceof Long id) {
            return id;
        }
        if (principal instanceof String s && !s.isBlank()) {
            return Long.parseLong(s.trim());
        }
        return null;
    }
}
