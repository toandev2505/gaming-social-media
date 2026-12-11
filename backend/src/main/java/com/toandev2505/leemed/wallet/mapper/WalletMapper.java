package com.toandev2505.leemed.wallet.mapper;

import com.toandev2505.leemed.wallet.dto.BankAccountResponse;
import com.toandev2505.leemed.wallet.dto.TransactionResponse;
import com.toandev2505.leemed.wallet.dto.WalletResponse;
import com.toandev2505.leemed.wallet.dto.WithdrawalResponse;
import com.toandev2505.leemed.wallet.entity.BankAccount;
import com.toandev2505.leemed.wallet.entity.Transaction;
import com.toandev2505.leemed.wallet.entity.Wallet;
import com.toandev2505.leemed.wallet.entity.Withdrawal;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface WalletMapper {

    WalletResponse toWalletResponse(Wallet wallet);
    TransactionResponse toTransactionResponse(Transaction transaction);
    BankAccountResponse toBankAccountResponse(BankAccount bankAccount);
    WithdrawalResponse toWithdrawalResponse(Withdrawal withdrawal);
}
