package com.toandev2505.leemed.interaction.moderation;

import com.toandev2505.leemed.interaction.entity.Interaction;
import com.toandev2505.leemed.interaction.entity.InteractionStatus;
import com.toandev2505.leemed.interaction.internal.repositorty.InteractionRepository;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.moderation.ReportedContentModerator;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CommentTargetModerator implements ReportedContentModerator {

    private final InteractionRepository interactionRepository;

    @Override
    public boolean supports(ReportTargetType targetType) {
        return targetType == ReportTargetType.COMMENT;
    }

    @Override
    public void banTarget(Long targetId, String reason) {
        var comment = interactionRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy comment id: " + targetId));
        comment.setStatus(InteractionStatus.HIDDEN);
        interactionRepository.save(comment);
    }

    @Override
    public void restoreTarget(Long targetId, String reason) {
        Interaction interaction = interactionRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy interaction id: " + targetId));
        interaction.setStatus(InteractionStatus.ACTIVE);
        interactionRepository.save(interaction);
    }
}
