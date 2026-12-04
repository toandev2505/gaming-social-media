package com.toandev2505.leemed.interaction.internal.controller;

import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.interaction.dto.*;
import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import com.toandev2505.leemed.interaction.internal.service.InteractionService;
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
@RequestMapping("/api/v1/interactions")
@RequiredArgsConstructor
public class InteractionController {

    private final InteractionService interactionService;

    @GetMapping("/summary")
    public ResponseEntity<InteractionSummaryResponse> getSummary(
            @RequestParam InteractionTargetType targetType,
            @RequestParam Long targetId,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        Long currentUserId = currentUser != null ? currentUser.getId() : null;
        return ResponseEntity.ok(interactionService.getSummary(targetType, targetId, currentUserId));
    }

    @GetMapping("/comments")
    public ResponseEntity<Page<InteractionResponse>> getComments(
            @RequestParam InteractionTargetType targetType,
            @RequestParam Long targetId,
            @PageableDefault(size = 10) Pageable pageable
    ) {
        return ResponseEntity.ok(interactionService.getComments(targetType, targetId, pageable));
    }

    @PostMapping("/likes/toggle")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InteractionSummaryResponse> toggleLike(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody ToggleLikeRequest request
    ) {
        return ResponseEntity.ok(interactionService.toggleLike(currentUser.getId(), request));
    }

    @PostMapping("/comments")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InteractionResponse> addComment(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody CreateCommentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interactionService.addComment(currentUser.getId(), request));
    }

    @PutMapping("/comments/{commentId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InteractionResponse> updateComment(
            @PathVariable Long commentId,
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody UpdateCommentRequest request
    ) {
        return ResponseEntity.ok(interactionService.updateComment(commentId, currentUser.getId(), request));
    }

    @DeleteMapping("/comments/{commentId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteComment(
            @PathVariable Long commentId,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        interactionService.deleteComment(commentId, currentUser.getId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/shares")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<InteractionSummaryResponse> share(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody ShareRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interactionService.share(currentUser.getId(), request));
    }
}
