package com.toandev2505.leemed.video.config;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.toandev2505.leemed.core.exception.TooManyRequestsException;
import com.toandev2505.leemed.core.security.CustomUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Component
public class VideoViewGuard {

    private static final int MAX_CALLS_PER_MINUTE = 20;
    private static final long VIEW_COOLDOWN_MINUTES = 1L;

    // Lưu dấu mốc (epoch millis) lần gần nhất được tính view cho cặp videoId:viewerKey (cooldown 1 phút)
    private final Cache<String, Long> viewCooldownCache = Caffeine.newBuilder()
            .expireAfterWrite(VIEW_COOLDOWN_MINUTES, TimeUnit.MINUTES)
            .maximumSize(200_000)
            .build();

    // Lưu cửa sổ đếm số lần gọi theo phút cho từng viewerKey
    private final Cache<String, RateWindow> rateLimitCache = Caffeine.newBuilder()
            .expireAfterWrite(1, TimeUnit.MINUTES)
            .maximumSize(100_000)
            .build();

    public boolean tryAcquireViewSlot(Long videoId, String viewerKey) {
        checkRateLimit(viewerKey);

        String lockKey = videoId + ":" + viewerKey;
        long now = System.currentTimeMillis();
        long cooldownMs = TimeUnit.MINUTES.toMillis(VIEW_COOLDOWN_MINUTES);

        Long lastCountedAt = viewCooldownCache.getIfPresent(lockKey);
        if (lastCountedAt != null && (now - lastCountedAt) < cooldownMs) {
            // Đã tính view trong 1 phút gần đây -> bỏ qua, không tăng view
            return false;
        }

        viewCooldownCache.put(lockKey, now);
        return true;
    }

    private void checkRateLimit(String viewerKey) {
        long currentMinute = System.currentTimeMillis() / 60_000L;
        RateWindow window = rateLimitCache.get(viewerKey, k -> new RateWindow(currentMinute, 0));

        synchronized (window) {
            if (window.minute != currentMinute) {
                window.minute = currentMinute;
                window.count = 0;
            }
            window.count++;
            if (window.count > MAX_CALLS_PER_MINUTE) {
                throw new TooManyRequestsException("Bạn thao tác quá nhanh, vui lòng thử lại sau.");
            }
        }
    }

    public String resolveViewerKey(HttpServletRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof CustomUserDetails user) {
            return "user:" + user.getId();
        }

        String ip = extractClientIp(request);
        String userAgent = Optional.ofNullable(request.getHeader("User-Agent")).orElse("unknown");
        String uaHash = Integer.toHexString(userAgent.hashCode());
        return "guest:" + ip + ":" + uaHash;
    }

    private String extractClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        String realIp = request.getHeader("X-Real-IP");
        if (realIp != null && !realIp.isBlank()) {
            return realIp.trim();
        }
        return request.getRemoteAddr();
    }

    private static class RateWindow {
        long minute;
        int count;

        RateWindow(long minute, int count) {
            this.minute = minute;
            this.count = count;
        }
    }
}