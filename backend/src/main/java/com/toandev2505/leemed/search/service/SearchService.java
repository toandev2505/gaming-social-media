package com.toandev2505.leemed.search.service;

import com.toandev2505.leemed.search.dto.GlobalSearchResponse;
import com.toandev2505.leemed.search.dto.SearchType;
import org.springframework.data.domain.Pageable;

public interface SearchService {

    GlobalSearchResponse search(String query, SearchType type, Pageable pageable);
}
