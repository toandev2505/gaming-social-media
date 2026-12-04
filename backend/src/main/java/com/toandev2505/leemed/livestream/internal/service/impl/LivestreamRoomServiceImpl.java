package com.toandev2505.leemed.livestream.internal.service.impl;

import com.toandev2505.leemed.livestream.dto.CreateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.dto.LivestreamHostDetailResponse;
import com.toandev2505.leemed.livestream.dto.LivestreamRoomResponse;
import com.toandev2505.leemed.livestream.dto.UpdateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.entity.LivestreamRoom;
import com.toandev2505.leemed.livestream.entity.LivestreamStatus;
import com.toandev2505.leemed.livestream.internal.repository.LivestreamRoomRepository;
import com.toandev2505.leemed.livestream.internal.service.LivestreamRoomService;
import com.toandev2505.leemed.livestream.mapper.LivestreamRoomMapper;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class LivestreamRoomServiceImpl implements LivestreamRoomService {

    private final LivestreamRoomRepository livestreamRoomRepository;
    private final LivestreamRoomMapper livestreamRoomMapper;
    private final String hlsBaseUrl;

    public LivestreamRoomServiceImpl(
            LivestreamRoomRepository livestreamRoomRepository,
            LivestreamRoomMapper livestreamRoomMapper,
            @Value("${app.livestream.hls-base-url:http://127.0.0.1:8888}") String hlsBaseUrl
    ) {
        this.livestreamRoomRepository = livestreamRoomRepository;
        this.livestreamRoomMapper = livestreamRoomMapper;
        this.hlsBaseUrl = normalizeBaseUrl(hlsBaseUrl);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<LivestreamRoomResponse> getRooms(LivestreamStatus status, Long creatorId, Pageable pageable) {
        Page<LivestreamRoom> page;
        if (creatorId != null) {
            page = livestreamRoomRepository.findAllByCreatorIdOrderByCreatedAtDesc(creatorId, pageable);
        } else {
            LivestreamStatus filterStatus = (status != null) ? status : LivestreamStatus.LIVE;
            page = livestreamRoomRepository.findAllByStatusOrderByCreatedAtDesc(filterStatus, pageable);
        }
        return page.map(this::toViewerResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public LivestreamRoomResponse getById(Long roomId) {
        LivestreamRoom room = livestreamRoomRepository.findById(roomId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phòng livestream với id: " + roomId));
        return toViewerResponse(room);
    }

    @Override
    @Transactional(readOnly = true)
    public LivestreamHostDetailResponse getHostDetail(Long roomId, Long currentCreatorId) {
        LivestreamRoom room = findOwnedRoom(roomId, currentCreatorId);
        return livestreamRoomMapper.toHostDetailResponse(room);
    }

    @Override
    @Transactional
    public LivestreamHostDetailResponse create(Long creatorId, CreateLivestreamRoomRequest request) {
        String streamKey = generateUniqueStreamKey();
        LivestreamRoom room = livestreamRoomMapper.toEntity(request, creatorId, streamKey);
        return livestreamRoomMapper.toHostDetailResponse(livestreamRoomRepository.save(room));
    }

    @Override
    @Transactional
    public LivestreamHostDetailResponse update(Long roomId, Long currentCreatorId, UpdateLivestreamRoomRequest request) {
        LivestreamRoom room = findOwnedRoom(roomId, currentCreatorId);

        room.setTitle(request.getTitle().trim());
        room.setThumbnailUrl(
                request.getThumbnailUrl() != null && !request.getThumbnailUrl().isBlank()
                        ? request.getThumbnailUrl().trim()
                        : null
        );
        if (request.getVodUrl() != null) {
            room.setVodUrl(request.getVodUrl().isBlank() ? null : request.getVodUrl().trim());
        }
        if (request.getStatus() != null) {
            room.setStatus(request.getStatus());
        }

        return livestreamRoomMapper.toHostDetailResponse(livestreamRoomRepository.save(room));
    }

    @Override
    @Transactional
    public LivestreamHostDetailResponse startLive(Long roomId, Long currentCreatorId) {
        LivestreamRoom room = findOwnedRoom(roomId, currentCreatorId);
        room.setStatus(LivestreamStatus.LIVE);
        return livestreamRoomMapper.toHostDetailResponse(livestreamRoomRepository.save(room));
    }

    @Override
    @Transactional
    public LivestreamHostDetailResponse endLive(Long roomId, Long currentCreatorId, String vodUrl) {
        LivestreamRoom room = findOwnedRoom(roomId, currentCreatorId);
        room.setStatus(LivestreamStatus.ENDED);
        if (vodUrl != null && !vodUrl.isBlank()) {
            room.setVodUrl(vodUrl.trim());
        }
        return livestreamRoomMapper.toHostDetailResponse(livestreamRoomRepository.save(room));
    }

    private LivestreamRoomResponse toViewerResponse(LivestreamRoom room) {
        LivestreamRoomResponse response = livestreamRoomMapper.toResponse(room);
        response.setPlaybackUrl(buildPlaybackUrl(room));
        return response;
    }

    private String buildPlaybackUrl(LivestreamRoom room) {
        if (room.getStatus() == LivestreamStatus.LIVE
                && room.getStreamKey() != null
                && !room.getStreamKey().isBlank()) {
            return hlsBaseUrl + "/live/" + room.getStreamKey().trim() + "/index.m3u8";
        }
        return null;
    }

    private String normalizeBaseUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            return "http://127.0.0.1:8888";
        }
        return rawUrl.trim().replaceAll("/+$", "");
    }

    private LivestreamRoom findOwnedRoom(Long roomId, Long currentCreatorId) {
        LivestreamRoom room = livestreamRoomRepository.findById(roomId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy phòng livestream với id: " + roomId));

        if (!room.getCreatorId().equals(currentCreatorId)) {
            throw new AccessDeniedException("Bạn không có quyền quản lý phòng livestream này");
        }
        return room;
    }

    private String generateUniqueStreamKey() {
        String key;
        do {
            key = "live_" + UUID.randomUUID().toString().replace("-", "");
        } while (livestreamRoomRepository.existsByStreamKey(key));
        return key;
    }
}