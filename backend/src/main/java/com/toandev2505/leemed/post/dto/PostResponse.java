package com.toandev2505.leemed.post.dto;

import com.toandev2505.leemed.core.dto.BaseDTO;
import com.toandev2505.leemed.post.entity.PostStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PostResponse extends BaseDTO {

    Long accountId;
    String content;
    List<String> mediaUrls;
    PostStatus status;
}
