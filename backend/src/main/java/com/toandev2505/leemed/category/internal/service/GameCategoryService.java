package com.toandev2505.leemed.category.internal.service;

import com.toandev2505.leemed.category.dto.CreateGameCategoryRequest;
import com.toandev2505.leemed.category.dto.GameCategoryResponse;
import com.toandev2505.leemed.category.dto.UpdateGameCategoryRequest;

import java.util.List;

public interface GameCategoryService {

    List<GameCategoryResponse> getCategories(boolean includeInactive);
    GameCategoryResponse getById(Long id);
    GameCategoryResponse getBySlug(String slug);
    GameCategoryResponse create(CreateGameCategoryRequest request);
    GameCategoryResponse update(Long id, UpdateGameCategoryRequest request);
    void delete(Long id);
}
