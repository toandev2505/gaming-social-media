package com.toandev2505.leemed.category.internal.service.impl;

import com.toandev2505.leemed.category.dto.CreateGameCategoryRequest;
import com.toandev2505.leemed.category.dto.GameCategoryResponse;
import com.toandev2505.leemed.category.dto.UpdateGameCategoryRequest;
import com.toandev2505.leemed.category.entity.GameCategory;
import com.toandev2505.leemed.category.mapper.GameCategoryMapper;
import com.toandev2505.leemed.category.internal.repository.GameCategoryRepository;
import com.toandev2505.leemed.category.internal.service.GameCategoryService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class GameCategoryServiceImpl implements GameCategoryService {

    private final GameCategoryRepository categoryRepository;
    private final GameCategoryMapper categoryMapper;

    @Override
    @Transactional(readOnly = true)
    public List<GameCategoryResponse> getCategories(boolean includeInactive) {
        List<GameCategory> categories = includeInactive
                ? categoryRepository.findAll(Sort.by(Sort.Direction.ASC, "name"))
                : categoryRepository.findAllByStatusTrueOrderByNameAsc();

        return categories.stream()
                .map(categoryMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public GameCategoryResponse getById(Long id) {
        GameCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy danh mục game với id: " + id));
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional(readOnly = true)
    public GameCategoryResponse getBySlug(String slug) {
        GameCategory category = categoryRepository.findBySlug(slug.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy danh mục game với slug: " + slug));
        return categoryMapper.toResponse(category);
    }

    @Override
    @Transactional
    public GameCategoryResponse create(CreateGameCategoryRequest request) {
        String trimmedName = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCase(trimmedName)) {
            throw new IllegalArgumentException("Tên danh mục game đã tồn tại");
        }

        String rawSlug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? request.getSlug()
                : trimmedName;
        String slug = toSlug(rawSlug);

        if (categoryRepository.existsBySlug(slug)) {
            throw new IllegalArgumentException("Slug danh mục game đã tồn tại");
        }

        GameCategory entity = categoryMapper.toEntity(request, slug);
        return categoryMapper.toResponse(categoryRepository.save(entity));
    }

    @Override
    @Transactional
    public GameCategoryResponse update(Long id, UpdateGameCategoryRequest request) {
        GameCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy danh mục game với id: " + id));

        String trimmedName = request.getName().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(trimmedName, id)) {
            throw new IllegalArgumentException("Tên danh mục game đã tồn tại");
        }

        String rawSlug = (request.getSlug() != null && !request.getSlug().isBlank())
                ? request.getSlug()
                : trimmedName;
        String slug = toSlug(rawSlug);

        if (categoryRepository.existsBySlugAndIdNot(slug, id)) {
            throw new IllegalArgumentException("Slug danh mục game đã tồn tại");
        }

        category.setName(trimmedName);
        category.setSlug(slug);
        category.setIconUrl(
                request.getIconUrl() != null && !request.getIconUrl().isBlank()
                        ? request.getIconUrl().trim()
                        : null
        );
        category.setStatus(request.isStatus());

        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new EntityNotFoundException("Không tìm thấy danh mục game với id: " + id);
        }
        categoryRepository.deleteById(id);
    }

    private String toSlug(String input) {
        String normalized = Normalizer.normalize(input.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replace('đ', 'd')
                .replace('Đ', 'd')
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        if (normalized.isBlank()) {
            throw new IllegalArgumentException("Không thể tạo slug hợp lệ từ giá trị đã nhập");
        }
        return normalized;
    }
}
