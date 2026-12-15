package com.toandev2505.leemed.post.moderation;

import com.toandev2505.leemed.post.entity.Post;
import com.toandev2505.leemed.post.entity.PostStatus;
import com.toandev2505.leemed.post.internal.repository.PostRepository;
import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.moderation.ReportedContentModerator;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PostTargetModerator implements ReportedContentModerator {

    private final PostRepository postRepository;

    @Override
    public boolean supports(ReportTargetType targetType) {
        return targetType == ReportTargetType.POST;
    }

    @Override
    public void banTarget(Long targetId, String reason) {
        var post = postRepository.findById(targetId)
                .orElseThrow(() -> new  EntityNotFoundException("Không tìm thấy bài viết id: " + targetId));
        post.setStatus(PostStatus.HIDDEN);
        postRepository.save(post);
    }

    @Override
    public void restoreTarget(Long targetId, String reason) {
        Post interaction = postRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy interaction id: " + targetId));
        interaction.setStatus(PostStatus.PUBLISHED);
        postRepository.save(interaction);
    }
}
