package com.toandev2505.leemed.wallet.internal.service;

import com.toandev2505.leemed.wallet.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface WalletService {

    WalletResponse getOrCreateWallet(Long accountId);
    TransactionResponse topUp(Long accountId, TopUpRequest request);
    Page<TransactionResponse> getTransactions(Long accountId, Pageable pageable);
    BankAccountResponse addBankAccount(Long creatorId, BankAccountRequest request);
    List<BankAccountResponse> getMyBankAccounts(Long creatorId);
    WithdrawalResponse requestWithdrawal(Long creatorId, CreateWithdrawalRequest request);
    Page<WithdrawalResponse> getMyWithdrawals(Long creatorId, Pageable pageable);
}
