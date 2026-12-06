"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Hls from "hls.js";
import { Radio, Share2, UserPlus, Check } from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import { LivestreamStatus } from "../models/livestream.types";
import { useLivestreamWatchViewModel } from "../viewmodels/useLivestreamWatchViewModel";

interface LivestreamWatchViewProps {
  roomId?: string;
}

function HlsVideoPlayer({
  src,
  poster,
}: {
  src: string;
  poster?: string | null;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    let hls: Hls | null = null;

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
    } else if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true });
      hls.loadSource(src);
      hls.attachMedia(video);
    }

    return () => {
      hls?.destroy();
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      poster={poster || undefined}
      controls
      autoPlay
      muted
      playsInline
      className="w-full h-full object-contain bg-black"
    />
  );
}

export function LivestreamWatchView({ roomId }: LivestreamWatchViewProps) {
  const vm = useLivestreamWatchViewModel(roomId);
  const room = vm.currentRoom;
  const [searchKeyword, setSearchKeyword] = useState("");

  const statusLabel: Record<LivestreamStatus, string> = {
    LIVE: "ĐANG PHÁT TRỰC TIẾP",
    OFFLINE: "NGOẠI TUYẾN",
    ENDED: "ĐÃ KẾT THÚC",
  };

  const hlsBaseUrl =
    process.env.NEXT_PUBLIC_HLS_BASE_URL || "http://127.0.0.1:8888";

  const roomWithStream = room as
    | (typeof room & { playbackUrl?: string | null; streamKey?: string | null })
    | null;

  const liveStreamUrl =
    roomWithStream?.playbackUrl ||
    (roomWithStream?.streamKey
      ? `${hlsBaseUrl}/live/${roomWithStream.streamKey}/index.m3u8`
      : null);

  const filteredRooms = vm.rooms.filter((item) => {
    const q = searchKeyword.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      (item.creatorName || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header
        searchValue={searchKeyword}
        onSearchChange={setSearchKeyword}
        rightActions={
          <Link
            href="/livestreams/studio"
            className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Vào Studio</span>
          </Link>
        }
      />

      <div className="flex-1 flex">
        <Sidebar />

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Player + Info + Room List */}
          <div className="xl:col-span-8 space-y-5">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "LIVE", label: "Đang phát (LIVE)" },
                  { id: "ENDED", label: "Đã kết thúc (ENDED)" },
                  { id: "OFFLINE", label: "Ngoại tuyến (OFFLINE)" },
                  { id: "ALL", label: "Tất cả" },
                ] as { id: LivestreamStatus | "ALL"; label: string }[]
              ).map((tab) => {
                const active = vm.statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => vm.setStatusFilter(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      active
                        ? "bg-[#b8f53b] text-zinc-950 font-semibold"
                        : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {vm.errorMessage && (
              <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300">
                {vm.errorMessage}
              </div>
            )}

            {vm.loading ? (
              <div className="h-72 rounded-2xl border border-zinc-900 bg-zinc-950 animate-pulse" />
            ) : !room ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center space-y-2">
                <p className="text-sm text-zinc-300">Hiện chưa có phòng livestream nào.</p>
              </div>
            ) : (
              <>
                {/* Player / Thumbnail / VOD */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-zinc-800 bg-black">
                  {room.status === "LIVE" && liveStreamUrl ? (
                    <HlsVideoPlayer
                      src={liveStreamUrl}
                      poster={room.thumbnailUrl}
                    />
                  ) : room.status === "ENDED" && room.vodUrl ? (
                    <video
                      src={room.vodUrl}
                      poster={room.thumbnailUrl || undefined}
                      controls
                      className="w-full h-full object-contain"
                    />
                  ) : room.thumbnailUrl ? (
                    <img
                      src={room.thumbnailUrl}
                      alt={room.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                      Phòng #{room.id} · {statusLabel[room.status]}
                    </div>
                  )}

                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      room.status === "LIVE"
                        ? "bg-[#b8f53b] text-zinc-950"
                        : "bg-zinc-900/90 text-zinc-300 border border-zinc-700"
                    }`}
                  >
                    {statusLabel[room.status]}
                  </span>
                </div>

                {/* Title + Creator + Actions */}
                <div className="space-y-3">
                  <h1 className="text-xl sm:text-2xl font-bold text-white">{room.title}</h1>

                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-900">
                    <div className="text-xs text-zinc-400">
                      <span className="font-semibold text-white">
                        {room.creatorName || `Creator #${room.creatorId}`}
                      </span>
                      <span> · Phòng #{room.id}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={vm.toggleFollow}
                        className={`h-9 px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          vm.isFollowing
                            ? "bg-[#b8f53b] text-zinc-950"
                            : "bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-800"
                        }`}
                      >
                        {vm.isFollowing ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Đang theo dõi</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Theo dõi</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={vm.copyShareLink}
                        className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{vm.copiedShare ? "Đã sao chép" : "Chia sẻ"}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {room.description || "Buổi phát sóng trực tiếp từ cộng đồng LeeMed."}
                  </p>
                </div>
              </>
            )}

            {/* Danh sách các phòng khác */}
            {filteredRooms.length > 0 && (
              <section className="space-y-3 pt-2">
                <h2 className="text-sm font-bold text-white">Danh sách phòng</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRooms.map((item) => (
                    <Link
                      key={item.id}
                      href={`/livestreams/${item.id}`}
                      className="rounded-2xl border border-zinc-800/80 bg-zinc-950 hover:border-zinc-700 p-3.5 space-y-2 transition block"
                    >
                      <div className="aspect-video w-full rounded-xl overflow-hidden bg-zinc-900">
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                            Phòng #{item.id}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-semibold text-[#b8f53b] uppercase">
                          {statusLabel[item.status]}
                        </span>
                        <span className="text-zinc-500">#{item.id}</span>
                      </div>
                      <p className="text-xs font-bold text-white line-clamp-1">{item.title}</p>
                      <p className="text-[11px] text-zinc-400">
                        {item.creatorName || `Creator #${item.creatorId}`}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right 4 cols: Thông tin phòng */}
          <aside className="xl:col-span-4 rounded-2xl border border-zinc-800/80 bg-zinc-950 p-4 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-white">Thông tin phòng</h3>
            {room ? (
              <>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Mã phòng</span>
                  <span className="text-zinc-200">#{room.id}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Trạng thái</span>
                  <span className="text-zinc-200">{statusLabel[room.status]}</span>
                </div>
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Creator ID</span>
                  <span className="text-zinc-200">#{room.creatorId}</span>
                </div>
              </>
            ) : (
              <p className="text-zinc-500">Chưa chọn phòng nào.</p>
            )}
          </aside>
        </main>
      </div>

      <Footer />
    </div>
  );
}