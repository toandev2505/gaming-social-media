package com.toandev2505.leemed.livestream.internal.controller;

import com.toandev2505.leemed.core.security.CustomUserDetails;
import com.toandev2505.leemed.livestream.dto.CreateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.dto.LivestreamHostDetailResponse;
import com.toandev2505.leemed.livestream.dto.LivestreamRoomResponse;
import com.toandev2505.leemed.livestream.dto.UpdateLivestreamRoomRequest;
import com.toandev2505.leemed.livestream.entity.LivestreamStatus;
import com.toandev2505.leemed.livestream.internal.service.LivestreamRoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/livestreams")
@RequiredArgsConstructor
public class LivestreamRoomController {

    private final LivestreamRoomService livestreamRoomService;

    // Public: Danh sách phòng (mặc định status=LIVE, hoặc lọc theo status/creatorId)
    @GetMapping
    public ResponseEntity<Page<LivestreamRoomResponse>> getRooms(
            @RequestParam(required = false) LivestreamStatus status,
            @RequestParam(required = false) Long creatorId,
            @PageableDefault(size = 12) Pageable pageable
    ) {
        return ResponseEntity.ok(livestreamRoomService.getRooms(status, creatorId, pageable));
    }

    // Public: Thông tin phòng cho người xem (không trả streamKey)
    @GetMapping("/{roomId}")
    public ResponseEntity<LivestreamRoomResponse> getById(@PathVariable Long roomId) {
        return ResponseEntity.ok(livestreamRoomService.getById(roomId));
    }

    // Chủ phòng (CREATOR): Xem chi tiết phòng kèm streamKey để cấu hình OBS/RTMP
    @GetMapping("/{roomId}/host")
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<LivestreamHostDetailResponse> getHostDetail(
            @PathVariable Long roomId,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(livestreamRoomService.getHostDetail(roomId, currentUser.getId()));
    }

    // CREATOR: Tạo phòng livestream
    @PostMapping
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<LivestreamHostDetailResponse> create(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody CreateLivestreamRoomRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(livestreamRoomService.create(currentUser.getId(), request));
    }

    // CREATOR: Cập nhật thông tin phòng
    @PutMapping("/{roomId}")
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<LivestreamHostDetailResponse> update(
            @PathVariable Long roomId,
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody UpdateLivestreamRoomRequest request
    ) {
        return ResponseEntity.ok(livestreamRoomService.update(roomId, currentUser.getId(), request));
    }

    // CREATOR: Bắt đầu phát sóng
    @PostMapping("/{roomId}/start")
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<LivestreamHostDetailResponse> startLive(
            @PathVariable Long roomId,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(livestreamRoomService.startLive(roomId, currentUser.getId()));
    }

    // CREATOR: Kết thúc phát sóng (tùy chọn truyền vodUrl bản lưu)
    @PostMapping("/{roomId}/end")
    @PreAuthorize("hasRole('CREATOR')")
    public ResponseEntity<LivestreamHostDetailResponse> endLive(
            @PathVariable Long roomId,
            @RequestParam(required = false) String vodUrl,
            @AuthenticationPrincipal CustomUserDetails currentUser
    ) {
        return ResponseEntity.ok(livestreamRoomService.endLive(roomId, currentUser.getId(), vodUrl));
    }
}
