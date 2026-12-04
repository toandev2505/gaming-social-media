import { LivestreamStudioView } from "@/modules/livestreams/views/LivestreamStudioView";

interface LivestreamStudioRoomPageProps {
  params: Promise<{ roomId: string }>;
}

export default async function LivestreamStudioRoomPage({
  params,
}: LivestreamStudioRoomPageProps) {
  const { roomId } = await params;
  return <LivestreamStudioView roomId={roomId} />;
}