"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Radio,
  Square,
  Eye,
  EyeOff,
  Copy,
  Check,
  Save,
  Plus,
  ExternalLink,
  Home,
  Film,
  MessageSquare,
} from "lucide-react";
import { useLivestreamStudioViewModel } from "../viewmodels/useLivestreamStudioViewModel";

interface LivestreamStudioViewProps {
  roomId?: string;
}

export function LivestreamStudioView({ roomId }: LivestreamStudioViewProps) {
  const vm = useLivestreamStudioViewModel(roomId);
  const [showStreamKey, setShowStreamKey] = useState(false);

  const rtmpUrl = vm.room?.rtmpUrl || "rtmp://live.leemed.local/live";
  const streamKey = vm.room?.streamKey || "";
  const maskedKey = streamKey
    ? `${streamKey.slice(0, 4)}••••••••••••${streamKey.slice(-4)}`
    : "Chưa có stream key";

  const statusBadgeStyle =
    vm.room?.status === "LIVE"
      ? "bg-[#b8f53b]/15 text-[#b8f53b] border-[#b8f53b]/40"
      : vm.room?.status === "ENDED"
        ? "bg-amber-950/60 text-amber-300 border-amber-800/70"
        : "bg-zinc-900 text-zinc-400 border-zinc-800";

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="h-14 px-4 lg:px-6 border-b border-zinc-900 bg-[#09090b]/95 sticky top-0 z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 font-bold text-base text-white">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[#b8f53b] text-black text-xs font-extrabold">
              L
            </span>
            <span>LeeMed Studio</span>
          </Link>

          {vm.room && (
            <span
              className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold uppercase ${statusBadgeStyle}`}
            >
              {vm.room.status}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {vm.room && (
            <Link
              href={`/livestreams/${vm.room.id}`}
              className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 inline-flex items-center gap-1.5"
            >
              <span>Xem trang người xem</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={vm.prepareNewRoomForm}
            className="h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Phòng mới</span>
          </button>

          {vm.room?.status === "LIVE" ? (
            <button
              type="button"
              disabled={vm.switchingState}
              onClick={vm.handleEndLive}
              className="h-9 px-4 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-white" />
              <span>{vm.switchingState ? "Đang dừng..." : "Kết thúc phát sóng"}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={vm.switchingState || !vm.room}
              onClick={vm.handleStartLive}
              className="h-9 px-4 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{vm.switchingState ? "Đang bật..." : "Bắt đầu phát sóng"}</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Sidebar */}
        <aside className="hidden md:flex w-56 shrink-0 flex-col justify-between border-r border-zinc-900 bg-zinc-950/60 p-3">
          <div className="space-y-5">
            <nav className="space-y-1 text-xs">
              <Link href="/" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900">
                <Home className="w-4 h-4" />
                <span>Trang chủ</span>
              </Link>
              <Link href="/videos" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900">
                <Film className="w-4 h-4" />
                <span>Video</span>
              </Link>
              <Link href="/posts" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900">
                <MessageSquare className="w-4 h-4" />
                <span>Bài viết</span>
              </Link>
              <Link href="/livestreams" className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-zinc-900 text-[#b8f53b] font-medium border border-zinc-800/80">
                <Radio className="w-4 h-4" />
                <span>Phòng Livestream</span>
              </Link>
            </nav>

            {vm.rooms.length > 0 && (
              <div className="space-y-1.5">
                <p className="px-2.5 text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
                  PHÒNG CỦA BẠN
                </p>
                {vm.rooms.map((r) => {
                  const active = vm.room?.id === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => vm.selectRoomById(r.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer ${
                        active
                          ? "bg-zinc-900 text-[#b8f53b] font-semibold"
                          : "text-zinc-400 hover:text-white hover:bg-zinc-900/60"
                      }`}
                    >
                      <span className="truncate">{r.title}</span>
                      <span className="text-[10px] uppercase shrink-0">{r.status}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* Main Studio Content */}
        <main className="flex-1 p-4 lg:p-6 max-w-6xl w-full mx-auto space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Phòng Livestream (Creator)</h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Cấu hình thông tin phòng, lấy Stream Key cho OBS/RTMP và điều khiển trạng thái phát sóng.
            </p>
          </div>

          {vm.errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300">
              {vm.errorMessage}
            </div>
          )}

          {vm.feedbackMessage && (
            <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
              {vm.feedbackMessage}
            </div>
          )}

          {vm.loading ? (
            <div className="h-64 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse" />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Cột trái: Preview + OBS / Stream Key + Form cấu hình */}
              <div className="lg:col-span-8 space-y-5">
                {/* Preview Card */}
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 overflow-hidden">
                  <div className="relative aspect-video bg-zinc-900 flex items-center justify-center">
                    {vm.thumbnailUrl ? (
                      <img
                        src={vm.thumbnailUrl}
                        alt={vm.title || "Xem trước phòng livestream"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center space-y-1 px-4">
                        <p className="text-sm font-semibold text-zinc-300">
                          {vm.room?.status === "LIVE"
                            ? "Đang phát sóng trực tiếp"
                            : "Chế độ xem trước phòng phát"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          Kết nối trình phát OBS bằng RTMP URL và Stream Key bên dưới.
                        </p>
                      </div>
                    )}

                    <span
                      className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusBadgeStyle}`}
                    >
                      {vm.room?.status ?? "OFFLINE"}
                    </span>
                  </div>
                </div>

                {/* Encoder Connection (Stream Key + RTMP URL) */}
                {vm.room && (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-bold text-white">Kết nối bộ phát (OBS / RTMP)</h2>
                      <span className="text-[11px] text-zinc-500">Không chia sẻ Stream Key công khai</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs text-zinc-400">Stream Key</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={showStreamKey ? streamKey : maskedKey}
                            className="flex-1 h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-200"
                          />
                          <button
                            type="button"
                            onClick={() => setShowStreamKey((s) => !s)}
                            title={showStreamKey ? "Ẩn key" : "Hiện key"}
                            className="h-9 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
                          >
                            {showStreamKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => vm.copyToClipboard(streamKey, "key")}
                            title="Sao chép Stream Key"
                            className="h-9 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
                          >
                            {vm.copiedField === "key" ? (
                              <Check className="w-4 h-4 text-[#b8f53b]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs text-zinc-400">RTMP URL</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={rtmpUrl}
                            className="flex-1 h-9 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-200"
                          />
                          <button
                            type="button"
                            onClick={() => vm.copyToClipboard(rtmpUrl, "rtmp")}
                            title="Sao chép RTMP URL"
                            className="h-9 px-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 cursor-pointer"
                          >
                            {vm.copiedField === "rtmp" ? (
                              <Check className="w-4 h-4 text-[#b8f53b]" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Form thông tin phòng & VOD */}
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5 space-y-4">
                  <h2 className="text-sm font-bold text-white">Cấu hình phòng phát sóng</h2>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-zinc-400">Tiêu đề buổi phát *</label>
                    <input
                      type="text"
                      value={vm.title}
                      onChange={(e) => vm.setTitle(e.target.value)}
                      placeholder="Ví dụ: Leo rank đêm cùng cộng đồng LeeMed"
                      className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none focus:border-[#b8f53b]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-zinc-400">Ảnh bìa (Thumbnail URL)</label>
                    <input
                      type="url"
                      value={vm.thumbnailUrl}
                      onChange={(e) => vm.setThumbnailUrl(e.target.value)}
                      placeholder="https://example.com/thumbnail.jpg"
                      className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none focus:border-[#b8f53b]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-zinc-400">Mô tả</label>
                    <textarea
                      rows={3}
                      value={vm.description}
                      onChange={(e) => vm.setDescription(e.target.value)}
                      placeholder="Nội dung buổi livestream, luật chơi hoặc ghi chú cho người xem..."
                      className="w-full p-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none focus:border-[#b8f53b]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs text-zinc-400">
                      Link bản lưu VOD (tùy chọn khi kết thúc phát sóng)
                    </label>
                    <input
                      type="url"
                      value={vm.vodUrl}
                      onChange={(e) => vm.setVodUrl(e.target.value)}
                      placeholder="https://example.com/vod-replay.mp4"
                      className="w-full h-10 px-3.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white outline-none focus:border-[#b8f53b]"
                    />
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={vm.saving}
                      onClick={vm.saveRoomSettings}
                      className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{vm.saving ? "Đang lưu..." : vm.room ? "Lưu thay đổi" : "Tạo phòng"}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Cột phải: Tóm tắt trạng thái phòng */}
              <aside className="lg:col-span-4 rounded-2xl border border-zinc-800/80 bg-zinc-950 p-5 space-y-3 text-xs">
                <h3 className="text-sm font-bold text-white">Trạng thái phòng</h3>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Mã phòng</span>
                  <span className="text-zinc-200 font-medium">
                    {vm.room ? `#${vm.room.id}` : "Chưa tạo"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Trạng thái hiện tại</span>
                  <span className="text-zinc-200 font-semibold">
                    {vm.room?.status ?? "OFFLINE"}
                  </span>
                </div>
                {vm.room?.vodUrl && (
                  <div className="pt-2 border-t border-zinc-900 space-y-1">
                    <span className="text-zinc-500 block">VOD đã lưu:</span>
                    <p className="text-zinc-300 break-all">{vm.room.vodUrl}</p>
                  </div>
                )}
              </aside>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}