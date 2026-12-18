package com.toandev2505.leemed.video.internal.service.impl;

import com.toandev2505.leemed.category.entity.GameCategory;
import com.toandev2505.leemed.category.internal.repository.GameCategoryRepository;
import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.moderation.service.ContentModerationFacade;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.video.config.VideoViewGuard;
import com.toandev2505.leemed.video.dto.UploadVideoRequest;
import com.toandev2505.leemed.video.dto.VideoResponse;
import com.toandev2505.leemed.video.entity.Video;
import com.toandev2505.leemed.video.entity.VideoStatus;
import com.toandev2505.leemed.video.internal.repository.VideoRepository;
import com.toandev2505.leemed.video.internal.service.VideoService;
import com.toandev2505.leemed.video.mapper.VideoMapper;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VideoServiceImpl implements VideoService {

    private final VideoRepository videoRepository;
    private final VideoMapper videoMapper;
    private final VideoViewGuard videoViewGuard;
    private final GameCategoryRepository gameCategoryRepository;
    private final ContentModerationFacade contentModerationFacade;

    @Override
    @Transactional
    public VideoResponse uploadVideo(UploadVideoRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        CustomUserDetails currentUser = (auth != null && auth.getPrincipal() instanceof CustomUserDetails user)
                ? user
                : null;

        Long effectiveCreatorId = request.getCreatorId();
        if (currentUser != null) {
            if (effectiveCreatorId == null) {
                effectiveCreatorId = currentUser.getId();
            } else {
                boolean isAdmin = "ADMIN".equalsIgnoreCase(currentUser.getRole());
                if (!isAdmin && !currentUser.getId().equals(effectiveCreatorId)) {
                    throw new AccessDeniedException("Bạn không thể đăng video với creatorId của tài khoản khác");
                }
            }
        }

        if (effectiveCreatorId == null) {
            throw new IllegalArgumentException("Không xác định được creatorId");
        }

        Video video = videoMapper.toEntity(request, effectiveCreatorId, VideoStatus.PUBLISHED);
        Video saved = videoRepository.save(video);

        contentModerationFacade.moderateAndReport(
                "VIDEO_TITLE",
                request.getTitle(),
                saved.getId(),
                ReportTargetType.VIDEO,
                request.getVideoUrl(),
                mod -> {
                    saved.setStatus(VideoStatus.HIDDEN);
                    videoRepository.save(saved);
                }
        );

        return enrichCategoryNames(List.of(saved)).get(0);
    }

    @Override
    public Page<VideoResponse> getVideos(Long gameCategoryId, Long creatorId, Pageable pageable) {
        Page<Video> page;
        if (creatorId != null) {
            page = videoRepository.findAllByCreatorIdAndStatusNotOrderByCreatedAtDesc(
                    creatorId, VideoStatus.DELETED, pageable
            );
        } else if (gameCategoryId != null) {
            page = videoRepository.findAllByStatusAndGameCategoryIdOrderByCreatedAtDesc(
                    VideoStatus.PUBLISHED, gameCategoryId, pageable
            );
        } else {
            page = videoRepository.findAllByStatusOrderByCreatedAtDesc(VideoStatus.PUBLISHED, pageable);
        }

        List<VideoResponse> enriched = enrichCategoryNames(page.getContent());
        Map<Long, VideoResponse> responseById = enriched.stream()
                .collect(Collectors.toMap(VideoResponse::getId, Function.identity()));

        return page.map(video -> responseById.getOrDefault(video.getId(), videoMapper.toResponse(video)));
    }

    @Override
    public VideoResponse getVideoById(Long id) {
        Video video = videoRepository.findByIdAndStatus(id, VideoStatus.PUBLISHED)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy video với id: " + id));
        return enrichCategoryNames(List.of(video)).get(0);
    }

    @Override
    @Transactional
    public void recordView(Long videoId, String viewerKey) {
        boolean exists = videoRepository.existsByIdAndStatus(videoId, VideoStatus.PUBLISHED);
        if (!exists) {
            throw new EntityNotFoundException("Không tìm thấy video id: " + videoId);
        }

        if (!videoViewGuard.tryAcquireViewSlot(videoId, viewerKey)) {
            return;
        }

        int updated = videoRepository.incrementViewCount(videoId);
        if (updated == 0) {
            throw new EntityNotFoundException("Không tìm thấy video id: " + videoId);
        }
    }

    private List<VideoResponse> enrichCategoryNames(List<Video> videos) {
        if (videos.isEmpty()) {
            return List.of();
        }

        List<Long> categoryIds = videos.stream()
                .map(Video::getGameCategoryId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        Map<Long, String> categoryNameMap = categoryIds.isEmpty()
                ? Map.of()
                : gameCategoryRepository.findAllById(categoryIds).stream()
                .collect(Collectors.toMap(
                        GameCategory::getId,
                        GameCategory::getName,
                        (existing, replacement) -> existing
                ));

        return videos.stream()
                .map(video -> {
                    VideoResponse dto = videoMapper.toResponse(video);
                    if (video.getGameCategoryId() != null) {
                        dto.setGameCategoryName(categoryNameMap.get(video.getGameCategoryId()));
                    }
                    return dto;
                })
                .toList();
    }
}