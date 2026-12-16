package com.toandev2505.leemed.search.service.impl;

import com.toandev2505.leemed.account.entity.Account; // chỉnh đúng package Account của bạn
import com.toandev2505.leemed.account.internal.repository.AccountRepository; // chỉnh đúng package AccountRepository của bạn
import com.toandev2505.leemed.category.entity.GameCategory;
import com.toandev2505.leemed.category.internal.repository.GameCategoryRepository;
import com.toandev2505.leemed.post.entity.Post;
import com.toandev2505.leemed.post.entity.PostStatus;
import com.toandev2505.leemed.post.internal.repository.PostRepository;
import com.toandev2505.leemed.profile.entity.Profile;
import com.toandev2505.leemed.profile.internal.repository.ProfileRepository;
import com.toandev2505.leemed.search.dto.GlobalSearchResponse;
import com.toandev2505.leemed.search.dto.SearchResultItem;
import com.toandev2505.leemed.search.dto.SearchType;
import com.toandev2505.leemed.search.service.SearchService;
import com.toandev2505.leemed.video.entity.Video;
import com.toandev2505.leemed.video.entity.VideoStatus;
import com.toandev2505.leemed.video.internal.repository.VideoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchServiceImpl implements SearchService {

    private final VideoRepository videoRepository;
    private final GameCategoryRepository gameCategoryRepository;
    private final PostRepository postRepository;
    private final ProfileRepository profileRepository;
    private final AccountRepository accountRepository;

    @Override
    public GlobalSearchResponse search(String query, SearchType type, Pageable pageable) {
        SearchType targetType = type == null ? SearchType.ALL : type;

        List<SearchResultItem> videos = (targetType == SearchType.ALL || targetType == SearchType.VIDEO)
                ? searchVideos(query, pageable)
                : List.of();

        List<SearchResultItem> categories = (targetType == SearchType.ALL || targetType == SearchType.CATEGORY)
                ? searchCategories(query, pageable)
                : List.of();

        List<SearchResultItem> posts = (targetType == SearchType.ALL || targetType == SearchType.POST)
                ? searchPosts(query, pageable)
                : List.of();

        List<SearchResultItem> profiles = (targetType == SearchType.ALL || targetType == SearchType.PROFILE)
                ? searchProfiles(query, pageable)
                : List.of();

        return new GlobalSearchResponse(query, videos, categories, posts, profiles);
    }

    private List<SearchResultItem> searchVideos(String query, Pageable pageable) {
        return videoRepository
                .findAllByStatusAndTitleContainingIgnoreCaseOrStatusAndDescriptionContainingIgnoreCase(
                        VideoStatus.PUBLISHED, query,
                        VideoStatus.PUBLISHED, query,
                        pageable
                )
                .getContent()
                .stream()
                .map(this::toVideoItem)
                .toList();
    }

    private List<SearchResultItem> searchCategories(String query, Pageable pageable) {
        return gameCategoryRepository
                .findAllByStatusTrueAndNameContainingIgnoreCaseOrStatusTrueAndSlugContainingIgnoreCase(
                        query, query, pageable
                )
                .getContent()
                .stream()
                .map(this::toCategoryItem)
                .toList();
    }

    private List<SearchResultItem> searchPosts(String query, Pageable pageable) {
        return postRepository
                .findAllByStatusAndContentContainingIgnoreCaseOrderByCreatedAtDesc(
                        PostStatus.PUBLISHED, query, pageable
                )
                .getContent()
                .stream()
                .map(this::toPostItem)
                .toList();
    }

    private List<SearchResultItem> searchProfiles(String query, Pageable pageable) {
        String keyword = query.startsWith("@") ? query.substring(1).trim() : query.trim();
        if (keyword.isBlank()) {
            return List.of();
        }

        List<Account> matchedAccounts = accountRepository.findAllByUsernameContainingIgnoreCase(keyword);
        Set<Long> matchedAccountIds = matchedAccounts.stream()
                .map(Account::getId)
                .collect(Collectors.toSet());

        Collection<Long> accountFilter = matchedAccountIds.isEmpty() ? Set.of(-1L) : matchedAccountIds;

        List<Profile> profiles = profileRepository
                .findDistinctByDisplayNameContainingIgnoreCaseOrBioContainingIgnoreCaseOrAccountIdIn(
                        keyword,
                        keyword,
                        accountFilter,
                        pageable
                );

        if (profiles.isEmpty()) {
            return List.of();
        }

        Set<Long> allAccountIds = profiles.stream()
                .map(Profile::getAccountId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<Long, String> usernameByAccountId = allAccountIds.isEmpty()
                ? Map.of()
                : accountRepository.findAllById(allAccountIds).stream()
                .filter(acc -> acc.getUsername() != null)
                .collect(Collectors.toMap(
                        Account::getId,
                        Account::getUsername,
                        (existing, replacement) -> existing
                ));

        return profiles.stream()
                .map(pr -> toProfileItem(pr, usernameByAccountId.get(pr.getAccountId())))
                .toList();
    }

    private SearchResultItem toVideoItem(Video v) {
        return new SearchResultItem(
                SearchType.VIDEO,
                v.getId(),
                v.getCreatorId(),
                null,
                v.getTitle(),
                v.getDescription(),
                v.getThumbnailUrl(),
                v.getViewCount()
        );
    }

    private SearchResultItem toCategoryItem(GameCategory c) {
        return new SearchResultItem(
                SearchType.CATEGORY,
                c.getId(),
                null,
                null,
                c.getName(),
                c.getSlug(),
                c.getIconUrl(),
                null
        );
    }

    private SearchResultItem toPostItem(Post p) {
        String firstMedia = (p.getMediaUrls() != null && !p.getMediaUrls().isEmpty())
                ? p.getMediaUrls().get(0)
                : null;
        return new SearchResultItem(
                SearchType.POST,
                p.getId(),
                p.getAccountId(),
                null,
                truncate(p.getContent(), 120),
                null,
                firstMedia,
                null
        );
    }

    private SearchResultItem toProfileItem(Profile pr, String username) {
        return new SearchResultItem(
                SearchType.PROFILE,
                pr.getId(),
                pr.getAccountId(),
                username,
                pr.getDisplayName(),
                pr.getBio(),
                pr.getAvatarUrl(),
                pr.getFollowerCount()
        );
    }

    private String truncate(String text, int maxLen) {
        if (text == null) {
            return "";
        }
        String cleaned = text.trim();
        return cleaned.length() <= maxLen ? cleaned : cleaned.substring(0, maxLen) + "...";
    }
}
