package com.toandev2505.leemed.report.internal.repository;

import com.toandev2505.leemed.report.entity.ReportStatus;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.entity.ReportTicket;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.Optional;

public interface ReportTicketRepository extends JpaRepository<ReportTicket, Long> {

    boolean existsByReporterIdAndTargetTypeAndTargetIdAndStatusIn(
            Long reporterId,
            ReportTargetType targetType,
            Long targetId,
            Iterable<ReportStatus> statuses
    );

    Page<ReportTicket> findAllByReporterIdOrderByCreatedAtDesc(Long reporterId, Pageable pageable);

    Page<ReportTicket> findAllByStatusOrderByCreatedAtDesc(ReportStatus status, Pageable pageable);

    Page<ReportTicket> findAllByTargetTypeAndTargetIdOrderByCreatedAtDesc(
            ReportTargetType targetType,
            Long targetId,
            Pageable pageable
    );

    //suport AI
    Optional<ReportTicket> findFirstByTargetTypeAndTargetIdAndStatusInOrderByCreatedAtDesc(
            ReportTargetType targetType,
            Long targetId,
            Collection<ReportStatus> statuses
    );

}
