package com.toandev2505.leemed.profile.mapper;

import com.toandev2505.leemed.category.entity.GameCategory;
import com.toandev2505.leemed.profile.dto.FollowUserItemResponse;
import com.toandev2505.leemed.profile.dto.ProfileResponse;
import com.toandev2505.leemed.profile.entity.Profile;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ProfileMapper {

    @Mapping(target = "username", ignore = true)
    @Mapping(target = "status", ignore = true)
    ProfileResponse toResponse(Profile profile);

    ProfileResponse.GameCategorySummary toGameCategorySummary(GameCategory gameCategory);

    @Mapping(target = "username", ignore = true)
    @Mapping(target = "following", ignore = true)
    FollowUserItemResponse toFollowUserItemResponse(Profile profile);
}
