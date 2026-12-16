package com.toandev2505.leemed.search.controller;

import com.toandev2505.leemed.search.dto.GlobalSearchResponse;
import com.toandev2505.leemed.search.dto.SearchType;
import com.toandev2505.leemed.search.service.SearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    @GetMapping
    public ResponseEntity<GlobalSearchResponse> search(
            @RequestParam String q,
            @RequestParam(defaultValue = "ALL") SearchType type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        String normalizedQuery = q == null ? "" : q.trim();
        if (normalizedQuery.isBlank()) {
            return ResponseEntity.ok(new GlobalSearchResponse("", List.of(), List.of(), List.of(), List.of()));
        }
        int safeSize = Math.min(Math.max(size, 1), 30);
        Pageable pageable = PageRequest.of(Math.max(page, 0), safeSize);
        return ResponseEntity.ok(searchService.search(normalizedQuery, type, pageable));
    }
}
