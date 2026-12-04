package com.toandev2505.leemed.interaction.internal.repositorty;

import com.toandev2505.leemed.interaction.entity.Interaction;
import com.toandev2505.leemed.interaction.entity.InteractionStatus;
import com.toandev2505.leemed.interaction.entity.InteractionTargetType;
import com.toandev2505.leemed.interaction.entity.InteractionType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface InteractionRepository extends JpaRepository<Interaction, Long> {

    Optional<Interaction> findByAccountIdAndTargetTypeAndTargetIdAndType(
            Long accountId,
            InteractionTargetType targetType,
            Long targetId,
            InteractionType type
    );

    boolean existsByAccountIdAndTargetTypeAndTargetIdAndTypeAndStatus(
            Long accountId,
            InteractionTargetType targetType,
            Long targetId,
            InteractionType type,
            InteractionStatus status
    );

    long countByTargetTypeAndTargetIdAndTypeAndStatus(
            InteractionTargetType targetType,
            Long targetId,
            InteractionType type,
            InteractionStatus status
    );

    Page<Interaction> findAllByTargetTypeAndTargetIdAndTypeAndStatusOrderByCreatedAtDesc(
            InteractionTargetType targetType,
            Long targetId,
            InteractionType type,
            InteractionStatus status,
            Pageable pageable
    );

    Optional<Interaction> findByIdAndTypeAndStatus(
            Long id,
            InteractionType type,
            InteractionStatus status
    );
}
