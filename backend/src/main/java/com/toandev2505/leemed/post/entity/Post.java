package com.toandev2505.leemed.post.entity;

import com.toandev2505.leemed.core.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.ArrayList;
import java.util.List;

@SuperBuilder
@Entity
@Table(name = "posts")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Post extends BaseEntity {

    @Column(name = "account_id", nullable = false)
    Long accountId; // FK -> Account.id

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    String content;

    // Khớp cột media_urls trên ERD (danh sách URL ảnh, không hỗ trợ video)
    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
            name = "post_media_urls",
            joinColumns = @JoinColumn(name = "post_id")
    )
    @Column(name = "media_url", length = 500)
    @OrderColumn(name = "display_order")
    @Builder.Default
    List<String> mediaUrls = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    @Builder.Default
    PostStatus status = PostStatus.PUBLISHED;
}
