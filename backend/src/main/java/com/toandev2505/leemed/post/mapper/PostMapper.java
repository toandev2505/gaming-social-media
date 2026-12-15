package com.toandev2505.leemed.post.mapper;

import com.toandev2505.leemed.post.dto.CreatePostRequest;
import com.toandev2505.leemed.post.dto.PostResponse;
import com.toandev2505.leemed.post.entity.Post;
import com.toandev2505.leemed.post.entity.PostStatus;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.Collections;
import java.util.List;

@Mapper(componentModel = "spring")
public interface PostMapper {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "modifiedAt", ignore = true)
    @Mapping(target = "accountId", source = "accountId")
    @Mapping(target = "status", source = "status")
    @Mapping(
            target = "content",
            expression = "java(request.getContent() != null ? request.getContent().trim() : null)"
    )
    @Mapping(target = "mediaUrls", expression = "java(sanitizeUrls(request.getMediaUrls()))")
    Post toEntity(CreatePostRequest request, Long accountId, PostStatus status);

    PostResponse toResponse(Post post);

    default List<String> sanitizeUrls(List<String> urls) {
        if (urls == null || urls.isEmpty()) {
            return Collections.emptyList();
        }
        return urls.stream()
                .filter(url -> url != null && !url.isBlank())
                .map(String::trim)
                .toList();
    }
}
