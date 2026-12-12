"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { PublicProfileView } from "@/modules/profile/views/PublicProfileView";
import { usePublicProfileViewModel } from "@/modules/profile/viewmodels/usePublicProfileViewModel";

function PublicProfileContent() {
  const params = useParams<{ username: string }>();
  const rawUsername = params?.username ?? "";
  const vm = usePublicProfileViewModel(rawUsername);

  return (
    <PublicProfileView
      username={rawUsername}
      profile={vm.profile}
      loading={vm.loading}
      errorMessage={vm.errorMessage}
      isFollowing={vm.isFollowing}
      followSubmitting={vm.followSubmitting}
      followError={vm.followError}
      onToggleFollow={vm.toggleFollow}
    />
  );
}

export default function PublicProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#09090b]" />}>
      <PublicProfileContent />
    </Suspense>
  );
}