package com.toandev2505.leemed.search.dto;

import java.util.List;

public record GlobalSearchResponse(
        String query,
        List<SearchResultItem> videos,
        List<SearchResultItem> categories,
        List<SearchResultItem> posts,
        List<SearchResultItem> profiles
) {}
