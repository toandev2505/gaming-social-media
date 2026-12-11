package com.toandev2505.leemed.wallet.internal.service.impl;

import com.toandev2505.leemed.wallet.dto.*;
import com.toandev2505.leemed.wallet.entity.*;
import com.toandev2505.leemed.wallet.internal.repository.BankAccountRepository;
import com.toandev2505.leemed.wallet.internal.repository.TransactionRepository;
import com.toandev2505.leemed.wallet.internal.repository.WalletRepository;
import com.toandev2505.leemed.wallet.internal.repository.WithdrawalRepository;
import com.toandev2505.leemed.wallet.internal.service.WalletService;
import com.toandev2505.leemed.wallet.mapper.WalletMapper;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class WalletServiceImpl implements WalletService {

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final BankAccountRepository bankAccountRepository;
    private final WithdrawalRepository withdrawalRepository;
    private final WalletMapper walletMapper;

    @Override
    @Transactional
    public WalletResponse getOrCreateWallet(Long accountId) {
        Wallet wallet = walletRepository.findByAccountId(accountId)
                .orElseGet(() -> walletRepository.save(
                        Wallet.builder()
                                .accountId(accountId)
                                .coinBalance(BigDecimal.ZERO)
                                .cashBalance(BigDecimal.ZERO)
                                .build()
                ));
        return walletMapper.toWalletResponse(wallet);
    }

    @Override
    @Transactional
    public TransactionResponse topUp(Long accountId, TopUpRequest request) {
        Wallet wallet = getWalletForUpdate(accountId);
        wallet.setCoinBalance(wallet.getCoinBalance().add(request.getCoins()));
        walletRepository.save(wallet);

        Transaction tx = transactionRepository.save(
                Transaction.builder()
                        .walletId(wallet.getId())
                        .amount(request.getAmount())
                        .coins(request.getCoins())
                        .type(TransactionType.TOP_UP)
                        .status(TransactionStatus.COMPLETED)
                        .build()
        );
        return walletMapper.toTransactionResponse(tx);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactions(Long accountId, Pageable pageable) {
        Wallet wallet = walletRepository.findByAccountId(accountId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy ví của accountId: " + accountId));
        return transactionRepository.findAllByWalletIdOrderByCreatedAtDesc(wallet.getId(), pageable)
                .map(walletMapper::toTransactionResponse);
    }

    @Override
    @Transactional
    public BankAccountResponse addBankAccount(Long creatorId, BankAccountRequest request) {
        BankAccount saved = bankAccountRepository.save(
                BankAccount.builder()
                        .creatorId(creatorId)
                        .bankName(request.getBankName().trim())
                        .accountNumber(request.getAccountNumber().trim())
                        .accountHolderName(request.getAccountHolderName().trim())
                        .status(BankAccountStatus.ACTIVE)
                        .build()
        );
        return walletMapper.toBankAccountResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BankAccountResponse> getMyBankAccounts(Long creatorId) {
        return bankAccountRepository.findAllByCreatorIdAndStatus(creatorId, BankAccountStatus.ACTIVE)
                .stream()
                .map(walletMapper::toBankAccountResponse)
                .toList();
    }

    @Override
    @Transactional
    public WithdrawalResponse requestWithdrawal(Long creatorId, CreateWithdrawalRequest request) {
        bankAccountRepository.findByIdAndCreatorId(request.getBankAccountId(), creatorId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy tài khoản ngân hàng hợp lệ"));

        Wallet wallet = getWalletForUpdate(creatorId);
        if (wallet.getCashBalance().compareTo(request.getAmount()) < 0) {
            throw new IllegalStateException("Số dư tiền mặt không đủ để rút");
        }

        wallet.setCashBalance(wallet.getCashBalance().subtract(request.getAmount()));
        walletRepository.save(wallet);

        Withdrawal withdrawal = withdrawalRepository.save(
                Withdrawal.builder()
                        .creatorId(creatorId)
                        .bankAccountId(request.getBankAccountId())
                        .amount(request.getAmount())
                        .status(WithdrawalStatus.PENDING)
                        .build()
        );

        transactionRepository.save(
                Transaction.builder()
                        .walletId(wallet.getId())
                        .amount(request.getAmount())
                        .coins(BigDecimal.ZERO)
                        .type(TransactionType.WITHDRAWAL)
                        .status(TransactionStatus.PENDING)
                        .build()
        );

        return walletMapper.toWithdrawalResponse(withdrawal);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<WithdrawalResponse> getMyWithdrawals(Long creatorId, Pageable pageable) {
        return withdrawalRepository.findAllByCreatorIdOrderByCreatedAtDesc(creatorId, pageable)
                .map(walletMapper::toWithdrawalResponse);
    }

    private Wallet getWalletForUpdate(Long accountId) {
        return walletRepository.findByAccountIdForUpdate(accountId)
                .orElseGet(() -> walletRepository.save(
                        Wallet.builder()
                                .accountId(accountId)
                                .coinBalance(BigDecimal.ZERO)
                                .cashBalance(BigDecimal.ZERO)
                                .build()
                ));
    }
}
