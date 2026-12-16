package com.toandev2505.leemed.search.dto;

public record SearchResultItem(
        SearchType type,       // VIDEO | CATEGORY | POST | PROFILE
        Long id,               // ID bản ghi gốc (với Profile có thể trả thêm accountId)
        Long accountId,        // Dùng khi điều hướng tới profile / tác giả bài viết
        String username,
        String title,          // Video: title | Category: name | Profile: displayName | Post: trích đoạn content
        String subtitle,       // Video: description/category | Category: slug | Profile: bio | Post: null/tag
        String imageUrl,       // Video: thumbnailUrl | Category: iconUrl | Profile: avatarUrl | Post: mediaUrls.get(0)
        Long metricCount
) {}
