import { Suspense } from "react";
import { LivestreamWatchView } from "@/modules/livestreams/views/LivestreamWatchView";

interface LivestreamDetailPageProps {
  params: Promise<{ roomId: string }>;
}

async function RoomContent({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  return <LivestreamWatchView roomId={roomId} />;
}

export default function LivestreamDetailPage({
  params,
}: LivestreamDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] text-zinc-400 p-6 text-xs">
          Đang tải phòng livestream...
        </div>
      }
    >
      <RoomContent params={params} />
    </Suspense>
  );
}