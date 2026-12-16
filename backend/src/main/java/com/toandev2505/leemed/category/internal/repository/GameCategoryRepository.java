package com.toandev2505.leemed.category.internal.repository;

import com.toandev2505.leemed.category.entity.GameCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GameCategoryRepository extends JpaRepository<GameCategory, Long> {

    List<GameCategory> findAllByStatusTrueOrderByNameAsc();

    Optional<GameCategory> findBySlug(String slug);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    Page<GameCategory> findAllByStatusTrueAndNameContainingIgnoreCaseOrStatusTrueAndSlugContainingIgnoreCase(
            String name, String slug, Pageable pageable
    );

}
