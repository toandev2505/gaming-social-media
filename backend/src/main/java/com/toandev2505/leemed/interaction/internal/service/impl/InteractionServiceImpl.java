package com.toandev2505.leemed.interaction.internal.service.impl;

import com.toandev2505.leemed.interaction.dto.*;
import com.toandev2505.leemed.interaction.entity.Interaction;
import com.toandev2505.leemed.interaction.entity.InteractionStatus;
import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import com.toandev2505.leemed.interaction.entity.InteractionType;
import com.toandev2505.leemed.interaction.internal.repositorty.InteractionRepository;
import com.toandev2505.leemed.interaction.internal.service.InteractionService;
import com.toandev2505.leemed.interaction.mapper.InteractionMapper;
import com.toandev2505.leemed.post.entity.PostStatus;
import com.toandev2505.leemed.post.internal.repository.PostRepository;
import com.toandev2505.leemed.video.internal.repository.VideoRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class InteractionServiceImpl implements InteractionService {

    private final InteractionRepository interactionRepository;
    private final VideoRepository videoRepository;
    private final PostRepository postRepository;
    private final InteractionMapper interactionMapper;

    @Override
    @Transactional
    public InteractionSummaryResponse toggleLike(Long accountId, ToggleLikeRequest request) {
        validateTargetExists(request.getTargetType(), request.getTargetId());

        Interaction like = interactionRepository
                .findByAccountIdAndTargetTypeAndTargetIdAndType(
                        accountId,
                        request.getTargetType(),
                        request.getTargetId(),
                        InteractionType.LIKE
                )
                .map(existing -> {
                    existing.setStatus(
                            existing.getStatus() == InteractionStatus.ACTIVE
                                    ? InteractionStatus.DELETED
                                    : InteractionStatus.ACTIVE
                    );
                    return existing;
                })
                .orElseGet(() -> Interaction.builder()
                        .accountId(accountId)
                        .targetType(request.getTargetType())
                        .targetId(request.getTargetId())
                        .type(InteractionType.LIKE)
                        .status(InteractionStatus.ACTIVE)
                        .build()
                );

        interactionRepository.save(like);
        return buildSummary(request.getTargetType(), request.getTargetId(), accountId);
    }

    @Override
    @Transactional
    public InteractionResponse addComment(Long accountId, CreateCommentRequest request) {
        validateTargetExists(request.getTargetType(), request.getTargetId());

        Interaction comment = interactionMapper.toCommentEntity(request, accountId);
        return interactionMapper.toResponse(interactionRepository.save(comment));
    }

    @Override
    @Transactional
    public InteractionResponse updateComment(Long commentId, Long currentUserId, UpdateCommentRequest request) {
        Interaction comment = interactionRepository
                .findByIdAndTypeAndStatus(commentId, InteractionType.COMMENT, InteractionStatus.ACTIVE)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy bình luận với id: " + commentId));

        if (!comment.getAccountId().equals(currentUserId)) {
            throw new AccessDeniedException("Bạn không có quyền sửa bình luận này");
        }

        comment.setContent(request.getContent().trim());
        return interactionMapper.toResponse(interactionRepository.save(comment));
    }

    @Override
    @Transactional
    public void deleteComment(Long commentId, Long currentUserId) {
        Interaction comment = interactionRepository
                .findByIdAndTypeAndStatus(commentId, InteractionType.COMMENT, InteractionStatus.ACTIVE)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy bình luận với id: " + commentId));

        if (!comment.getAccountId().equals(currentUserId)) {
            throw new AccessDeniedException("Bạn không có quyền xóa bình luận này");
        }

        comment.setStatus(InteractionStatus.DELETED);
        interactionRepository.save(comment);
    }

    @Override
    @Transactional
    public InteractionSummaryResponse share(Long accountId, ShareRequest request) {
        validateTargetExists(request.getTargetType(), request.getTargetId());

        Interaction share = interactionMapper.toShareEntity(request, accountId);
        interactionRepository.save(share);

        return buildSummary(request.getTargetType(), request.getTargetId(), accountId);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<InteractionResponse> getComments(InteractionTargetType targetType, Long targetId, Pageable pageable) {
        return interactionRepository
                .findAllByTargetTypeAndTargetIdAndTypeAndStatusOrderByCreatedAtDesc(
                        targetType,
                        targetId,
                        InteractionType.COMMENT,
                        InteractionStatus.ACTIVE,
                        pageable
                )
                .map(interactionMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public InteractionSummaryResponse getSummary(InteractionTargetType targetType, Long targetId, Long currentUserId) {
        validateTargetExists(targetType, targetId);
        return buildSummary(targetType, targetId, currentUserId);
    }

    private InteractionSummaryResponse buildSummary(InteractionTargetType targetType, Long targetId, Long currentUserId) {
        long likeCount = interactionRepository.countByTargetTypeAndTargetIdAndTypeAndStatus(
                targetType, targetId, InteractionType.LIKE, InteractionStatus.ACTIVE
        );
        long commentCount = interactionRepository.countByTargetTypeAndTargetIdAndTypeAndStatus(
                targetType, targetId, InteractionType.COMMENT, InteractionStatus.ACTIVE
        );
        long shareCount = interactionRepository.countByTargetTypeAndTargetIdAndTypeAndStatus(
                targetType, targetId, InteractionType.SHARE, InteractionStatus.ACTIVE
        );

        boolean liked = currentUserId != null && interactionRepository
                .existsByAccountIdAndTargetTypeAndTargetIdAndTypeAndStatus(
                        currentUserId, targetType, targetId, InteractionType.LIKE, InteractionStatus.ACTIVE
                );

        return InteractionSummaryResponse.builder()
                .targetType(targetType)
                .targetId(targetId)
                .likeCount(likeCount)
                .commentCount(commentCount)
                .shareCount(shareCount)
                .likedByCurrentUser(liked)
                .build();
    }

    private void validateTargetExists(InteractionTargetType targetType, Long targetId) {
        boolean exists = switch (targetType) {
            case VIDEO -> videoRepository.existsById(targetId);
            case POST -> postRepository.findByIdAndStatusNot(targetId, PostStatus.DELETED).isPresent();
        };

        if (!exists) {
            throw new EntityNotFoundException("Không tìm thấy " + targetType + " với id: " + targetId);
        }
    }
}
