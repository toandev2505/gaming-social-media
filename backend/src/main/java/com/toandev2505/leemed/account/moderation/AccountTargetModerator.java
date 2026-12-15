package com.toandev2505.leemed.account.moderation;

import com.toandev2505.leemed.account.entity.Account;
import com.toandev2505.leemed.account.entity.AccountStatus;
import com.toandev2505.leemed.account.internal.repository.AccountRepository;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.moderation.ReportedContentModerator;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AccountTargetModerator implements ReportedContentModerator {

    private final AccountRepository accountRepository;

    @Override
    public boolean supports(ReportTargetType targetType) {
        return targetType == ReportTargetType.ACCOUNT;
    }

    @Override
    public void banTarget(Long targetId, String reason) {
        var account = accountRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy tài khoản id: " + targetId));
        account.setStatus(AccountStatus.BANNED);
        accountRepository.save(account);
    }

    @Override
    public void restoreTarget(Long targetId, String reason) {
        Account interaction = accountRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy interaction id: " + targetId));
        interaction.setStatus(AccountStatus.ACTIVE);
        accountRepository.save(interaction);
    }
}
