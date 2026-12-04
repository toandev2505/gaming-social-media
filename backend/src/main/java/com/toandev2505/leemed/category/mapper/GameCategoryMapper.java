package com.toandev2505.leemed.category.mapper;

import com.toandev2505.leemed.category.dto.CreateGameCategoryRequest;
import com.toandev2505.leemed.category.dto.GameCategoryResponse;
import com.toandev2505.leemed.category.entity.GameCategory;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface GameCategoryMapper {

    @Mapping(target = "name", expression = "java(request.getName().trim())")
    @Mapping(target = "slug", source = "normalizedSlug")
    @Mapping(target = "iconUrl", expression = "java(request.getIconUrl() != null && !request.getIconUrl().isBlank() ? request.getIconUrl().trim() : null)")
    @Mapping(target = "status", source = "request.status")
    GameCategory toEntity(CreateGameCategoryRequest request, String normalizedSlug);

    GameCategoryResponse toResponse(GameCategory category);
}
