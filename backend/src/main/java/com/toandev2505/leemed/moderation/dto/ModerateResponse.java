package com.toandev2505.leemed.moderation.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ModerateResponse(
        @JsonProperty("source_type") String sourceType,
        String label,
        Double confidence,
        String action // ALLOW | REVIEW | BLOCK
) {}
