package com.toandev2505.leemed.profile.internal.repository;

import com.toandev2505.leemed.profile.entity.Profile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.net.ContentHandler;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProfileRepository extends JpaRepository<Profile, Long> {

    @EntityGraph(attributePaths = "favoriteGames")
    Optional<Profile> findByAccountId(Long accountId);

    boolean existsByDisplayNameIgnoreCase(String displayName);

    boolean existsByDisplayNameIgnoreCaseAndAccountIdNot(String displayName, Long accountId);

    @Modifying
    @Query("UPDATE Profile p SET p.followingCount = p.followingCount + 1 WHERE p.accountId = :accountId")
    void incrementFollowingCount(@Param("accountId") Long accountId);

    @Modifying
    @Query("UPDATE Profile p SET p.followerCount = p.followerCount + 1 WHERE p.accountId = :accountId")
    void incrementFollowerCount(@Param("accountId") Long accountId);

    @Modifying
    @Query("""
        UPDATE Profile p
        SET p.followingCount = CASE WHEN p.followingCount > 0 THEN p.followingCount - 1 ELSE 0 END
        WHERE p.accountId = :accountId
        """)
    void decrementFollowingCount(@Param("accountId") Long accountId);

    @Modifying
    @Query("""
        UPDATE Profile p
        SET p.followerCount = CASE WHEN p.followerCount > 0 THEN p.followerCount - 1 ELSE 0 END
        WHERE p.accountId = :accountId
        """)
    void decrementFollowerCount(@Param("accountId") Long accountId);

    Page<Profile> findAllByDisplayNameContainingIgnoreCaseOrBioContainingIgnoreCase(
            String displayName, String bio, Pageable pageable
    );

    List<Profile> findDistinctByDisplayNameContainingIgnoreCaseOrBioContainingIgnoreCaseOrAccountIdIn(
            String displayName,
            String bio,
            Collection<Long> accountIds,
            Pageable pageable
    );
}