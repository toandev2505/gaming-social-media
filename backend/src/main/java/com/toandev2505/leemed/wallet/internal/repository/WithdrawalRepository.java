package com.toandev2505.leemed.wallet.internal.repository;

import com.toandev2505.leemed.wallet.entity.Withdrawal;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WithdrawalRepository extends JpaRepository<Withdrawal, Long> {

    Page<Withdrawal> findAllByCreatorIdOrderByCreatedAtDesc(Long creatorId, Pageable pageable);
}
