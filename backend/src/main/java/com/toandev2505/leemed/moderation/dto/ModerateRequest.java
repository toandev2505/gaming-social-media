package com.toandev2505.leemed.moderation.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ModerateRequest(
        @JsonProperty("source_type") String sourceType,
        String text) {}