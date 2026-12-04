package com.toandev2505.leemed.profile.internal.repository;

import com.toandev2505.leemed.profile.entity.ApplicationStatus;
import com.toandev2505.leemed.profile.entity.CreatorApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CreatorApplicationRepository extends JpaRepository<CreatorApplication, Long> {

    boolean existsByAccountIdAndStatus(Long accountId, ApplicationStatus status);

    boolean existsByDesiredHandleIgnoreCaseAndStatus(String desiredHandle, ApplicationStatus status);

    Optional<CreatorApplication> findFirstByAccountIdOrderByCreatedAtDesc(Long accountId);

    Page<CreatorApplication> findByStatus(ApplicationStatus status, Pageable pageable);
}
