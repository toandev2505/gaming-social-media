package com.toandev2505.leemed.interaction.internal.service;

import com.toandev2505.leemed.interaction.dto.*;
import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface InteractionService {

    InteractionSummaryResponse toggleLike(Long accountId, ToggleLikeRequest request);
    InteractionResponse addComment(Long accountId, CreateCommentRequest request);
    InteractionResponse updateComment(Long commentId, Long currentUserId, UpdateCommentRequest request);
    void deleteComment(Long commentId, Long currentUserId);
    InteractionSummaryResponse share(Long accountId, ShareRequest request);
    Page<InteractionResponse> getComments(InteractionTargetType targetType, Long targetId, Pageable pageable);
    InteractionSummaryResponse getSummary(InteractionTargetType targetType, Long targetId, Long currentUserId);
}
