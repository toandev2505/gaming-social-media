package com.toandev2505.leemed.wallet.internal.controller;

import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.wallet.dto.*;
import com.toandev2505.leemed.wallet.internal.service.WalletService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wallets")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;

    @GetMapping("/me")
    public ResponseEntity<WalletResponse> getMyWallet(@AuthenticationPrincipal Object principal) {
        return ResponseEntity.ok(walletService.getOrCreateWallet(resolveAccountId(principal)));
    }

    @PostMapping("/me/top-up")
    public ResponseEntity<TransactionResponse> topUp(
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody TopUpRequest request
    ) {
        return ResponseEntity.ok(walletService.topUp(resolveAccountId(principal), request));
    }

    @GetMapping("/me/transactions")
    public ResponseEntity<Page<TransactionResponse>> getTransactions(
            @AuthenticationPrincipal Object principal,
            Pageable pageable
    ) {
        return ResponseEntity.ok(walletService.getTransactions(resolveAccountId(principal), pageable));
    }

    @PostMapping("/me/bank-accounts")
    public ResponseEntity<BankAccountResponse> addBankAccount(
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody BankAccountRequest request
    ) {
        return ResponseEntity.ok(walletService.addBankAccount(resolveAccountId(principal), request));
    }

    @GetMapping("/me/bank-accounts")
    public ResponseEntity<List<BankAccountResponse>> getMyBankAccounts(
            @AuthenticationPrincipal Object principal
    ) {
        return ResponseEntity.ok(walletService.getMyBankAccounts(resolveAccountId(principal)));
    }

    @PostMapping("/me/withdrawals")
    public ResponseEntity<WithdrawalResponse> requestWithdrawal(
            @AuthenticationPrincipal Object principal,
            @Valid @RequestBody CreateWithdrawalRequest request
    ) {
        return ResponseEntity.ok(walletService.requestWithdrawal(resolveAccountId(principal), request));
    }

    @GetMapping("/me/withdrawals")
    public ResponseEntity<Page<WithdrawalResponse>> getMyWithdrawals(
            @AuthenticationPrincipal Object principal,
            Pageable pageable
    ) {
        return ResponseEntity.ok(walletService.getMyWithdrawals(resolveAccountId(principal), pageable));
    }

    private Long resolveAccountId(Object principal) {
        if (principal == null) {
            throw new IllegalStateException("Không tìm thấy thông tin xác thực người dùng");
        }
        if (principal instanceof CustomUserDetails user) {
            // Đổi getId() thành getAccountId() nếu CustomUserDetails đặt tên khác
            Long id = user.getId();
            if (id == null) {
                throw new IllegalStateException("CustomUserDetails có id null");
            }
            return id;
        }
        if (principal instanceof Long id) {
            return id;
        }
        if (principal instanceof String s && !s.isBlank()) {
            return Long.parseLong(s.trim());
        }
        throw new IllegalStateException("Không lấy được accountId từ principal: " + principal);
    }
}