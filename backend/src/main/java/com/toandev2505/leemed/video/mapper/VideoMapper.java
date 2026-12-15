package com.toandev2505.leemed.video.mapper;

import com.toandev2505.leemed.video.dto.UploadVideoRequest;
import com.toandev2505.leemed.video.dto.VideoResponse;
import com.toandev2505.leemed.video.entity.Video;
import com.toandev2505.leemed.video.entity.VideoStatus;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface VideoMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "modifiedAt", ignore = true)
    @Mapping(target = "creatorId", source = "creatorId")
    @Mapping(target = "viewCount", ignore = true)
    @Mapping(target = "status", source = "status")
    @Mapping(target = "title", expression = "java(request.getTitle().trim())")
    @Mapping(target = "description", expression = "java(request.getDescription() != null ? request.getDescription().trim() : null)")
    @Mapping(target = "videoUrl", expression = "java(request.getVideoUrl().trim())")
    @Mapping(target = "durationSeconds", source = "request.durationSeconds")
    @Mapping(target = "thumbnailUrl", expression = "java(request.getThumbnailUrl() != null ? request.getThumbnailUrl().trim() : null)")
    Video toEntity(UploadVideoRequest request, Long creatorId, VideoStatus status);

    @Mapping(target = "gameCategoryName", ignore = true)
    VideoResponse toResponse(Video video);
}