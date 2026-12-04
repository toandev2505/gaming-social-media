package com.toandev2505.leemed.profile.internal.repository;

import com.toandev2505.leemed.profile.entity.CreatorChannel;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CreatorChannelRepository extends JpaRepository<CreatorChannel, Long> {

    boolean existsByAccountId(Long accountId);

    boolean existsByHandleIgnoreCase(String handle);
}
