package com.toandev2505.leemed.category.internal.controller;

import com.toandev2505.leemed.category.dto.CreateGameCategoryRequest;
import com.toandev2505.leemed.category.dto.GameCategoryResponse;
import com.toandev2505.leemed.category.dto.UpdateGameCategoryRequest;
import com.toandev2505.leemed.category.internal.service.GameCategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/game-categories")
@RequiredArgsConstructor
public class GameCategoryController {

    private final GameCategoryService categoryService;

    // Mặc định chỉ trả về các danh mục đang active (includeInactive=true dùng cho admin)
    @GetMapping
    public ResponseEntity<List<GameCategoryResponse>> getCategories(
            @RequestParam(defaultValue = "false") boolean includeInactive
    ) {
        return ResponseEntity.ok(categoryService.getCategories(includeInactive));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GameCategoryResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(categoryService.getById(id));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<GameCategoryResponse> getBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(categoryService.getBySlug(slug));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<GameCategoryResponse> create(@Valid @RequestBody CreateGameCategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<GameCategoryResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateGameCategoryRequest request
    ) {
        return ResponseEntity.ok(categoryService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
