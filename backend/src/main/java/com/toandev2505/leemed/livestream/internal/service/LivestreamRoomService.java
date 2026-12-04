package com.toandev2505.leemed.livestream.internal.service;

import com.toandev2505.leemed.livestream.dto.CreateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.dto.LivestreamHostDetailResponse;
import com.toandev2505.leemed.livestream.dto.LivestreamRoomResponse;
import com.toandev2505.leemed.livestream.dto.UpdateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.entity.LivestreamStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface LivestreamRoomService {

    Page<LivestreamRoomResponse> getRooms(LivestreamStatus status, Long creatorId, Pageable pageable);
    LivestreamRoomResponse getById(Long roomId);
    LivestreamHostDetailResponse getHostDetail(Long roomId, Long currentCreatorId);
    LivestreamHostDetailResponse create(Long creatorId, CreateLivestreamRoomRequest request);
    LivestreamHostDetailResponse update(Long roomId, Long currentCreatorId, UpdateLivestreamRoomRequest request);
    LivestreamHostDetailResponse startLive(Long roomId, Long currentCreatorId);
    LivestreamHostDetailResponse endLive(Long roomId, Long currentCreatorId, String vodUrl);
}
