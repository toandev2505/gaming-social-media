package com.toandev2505.leemed.interaction.mapper;

import com.toandev2505.leemed.interaction.dto.CreateCommentRequest;
import com.toandev2505.leemed.interaction.dto.InteractionResponse;
import com.toandev2505.leemed.interaction.dto.ShareRequest;
import com.toandev2505.leemed.interaction.entity.Interaction;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface InteractionMapper {

    @Mapping(target = "accountId", source = "accountId")
    @Mapping(target = "type", constant = "COMMENT")
    @Mapping(target = "status", constant = "ACTIVE")
    @Mapping(target = "content", expression = "java(request.getContent().trim())")
    Interaction toCommentEntity(CreateCommentRequest request, Long accountId);

    @Mapping(target = "accountId", source = "accountId")
    @Mapping(target = "type", constant = "SHARE")
    @Mapping(target = "status", constant = "ACTIVE")
    @Mapping(target = "content", expression = "java(request.getContent() != null && !request.getContent().isBlank() ? request.getContent().trim() : null)")
    Interaction toShareEntity(ShareRequest request, Long accountId);

    InteractionResponse toResponse(Interaction interaction);
}
