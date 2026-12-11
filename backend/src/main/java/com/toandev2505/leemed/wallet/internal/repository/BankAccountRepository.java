package com.toandev2505.leemed.wallet.internal.repository;

import com.toandev2505.leemed.wallet.entity.BankAccount;
import com.toandev2505.leemed.wallet.entity.BankAccountStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {

    List<BankAccount> findAllByCreatorIdAndStatus(Long creatorId, BankAccountStatus status);
    Optional<BankAccount> findByIdAndCreatorId(Long id, Long creatorId);
}
