package com.toandev2505.leemed.wallet.internal.repository;

import com.toandev2505.leemed.wallet.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Page<Transaction> findAllByWalletIdOrderByCreatedAtDesc(Long walletId, Pageable pageable);
}
