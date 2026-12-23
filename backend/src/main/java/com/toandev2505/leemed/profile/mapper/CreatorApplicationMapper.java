package com.toandev2505.leemed.profile.mapper;

import com.toandev2505.leemed.profile.dto.CreatorApplicationResponse;
import com.toandev2505.leemed.profile.dto.SubmitCreatorApplicationRequest;
import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import com.toandev2505.leemed.profile.entity.CreatorApplication;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;
import org.mapstruct.ReportingPolicy;

import java.util.Locale;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CreatorApplicationMapper {

    @Mapping(target = "accountId", source = "accountId")
    @Mapping(target = "status", source = "status")
    @Mapping(target = "desiredChannelName", source = "request.desiredChannelName", qualifiedByName = "trimToNull")
    @Mapping(target = "desiredHandle", source = "request.desiredHandle", qualifiedByName = "normalizeHandle")
    @Mapping(target = "channelDescription", source = "request.channelDescription", qualifiedByName = "trimToNull")
    @Mapping(target = "portfolioLinks", source = "request.portfolioLinks", qualifiedByName = "trimToNull")
    @Mapping(target = "agreedToTerms", source = "request.agreedToTerms")
    @Mapping(target = "reviewedAt", ignore = true)
    @Mapping(target = "rejectionReason", ignore = true)
    CreatorApplication toEntity(SubmitCreatorApplicationRequest request, Long accountId, ApplicationStatus status);

    CreatorApplicationResponse toResponse(CreatorApplication application);

    @Named("trimToNull")
    default String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    @Named("normalizeHandle")
    default String normalizeHandle(String rawHandle) {
        String cleaned = trimToNull(rawHandle);
        if (cleaned == null) {
            return null;
        }
        String lower = cleaned.toLowerCase(Locale.ROOT);
        return lower.startsWith("@") ? lower : "@" + lower;
    }
}