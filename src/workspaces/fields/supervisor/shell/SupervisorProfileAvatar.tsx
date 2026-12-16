"use client";
import { CircleUserRound } from "lucide-react";
import { Avatar, AvatarBadge, AvatarFallback } from "@/shared/components/ui/avatar";

export function SupervisorProfileAvatar() {
  return <Avatar className="spv-header-avatar" aria-hidden="true">
    <AvatarFallback><CircleUserRound /></AvatarFallback>
    <AvatarBadge className="spv-profile-avatar-badge" />
  </Avatar>;
}
