package com.toandev2505.leemed.livestream.mapper;

import com.toandev2505.leemed.livestream.dto.CreateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.dto.LivestreamHostDetailResponse;
import com.toandev2505.leemed.livestream.dto.LivestreamRoomResponse;
import com.toandev2505.leemed.livestream.entity.LivestreamRoom;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface LivestreamRoomMapper {

    @Mapping(target = "creatorId", source = "creatorId")
    @Mapping(target = "streamKey", source = "streamKey")
    @Mapping(target = "status", constant = "OFFLINE")
    @Mapping(target = "title", expression = "java(request.getTitle().trim())")
    @Mapping(target = "thumbnailUrl", expression = "java(request.getThumbnailUrl() != null && !request.getThumbnailUrl().isBlank() ? request.getThumbnailUrl().trim() : null)")
    LivestreamRoom toEntity(CreateLivestreamRoomRequest request, Long creatorId, String streamKey);

    LivestreamRoomResponse toResponse(LivestreamRoom room);

    LivestreamHostDetailResponse toHostDetailResponse(LivestreamRoom room);
}
