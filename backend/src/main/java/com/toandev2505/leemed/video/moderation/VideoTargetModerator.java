package com.toandev2505.leemed.video.moderation;

import com.toandev2505.leemed.report.entity.ReportTargetType;
import com.toandev2505.leemed.report.moderation.ReportedContentModerator;
import com.toandev2505.leemed.video.entity.Video;
import com.toandev2505.leemed.video.entity.VideoStatus;
import com.toandev2505.leemed.video.internal.repository.VideoRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class VideoTargetModerator implements ReportedContentModerator {

    private final VideoRepository videoRepository;

    @Override
    public boolean supports(ReportTargetType targetType) {
        return targetType == ReportTargetType.VIDEO;
    }

    @Override
    public void banTarget(Long targetId, String reason) {
        var video = videoRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy video id: " + targetId));
        video.setStatus(VideoStatus.HIDDEN);
        videoRepository.save(video);
    }

    @Override
    public void restoreTarget(Long targetId, String reason) {
        Video interaction = videoRepository.findById(targetId)
                .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy interaction id: " + targetId));
        interaction.setStatus(VideoStatus.PUBLISHED);
        videoRepository.save(interaction);
    }
}
