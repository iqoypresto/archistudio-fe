"use client";

import { useProjectAreasQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/area.hooks";
import { useProjectCommsQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/comms.hooks";
import { useProjectDrawingsQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/drawing.hooks";
import { useProjectDetailQuery } from "@/workspaces/fields/supervisor/features/projects/hooks/project.hooks";
import { isCommsAllowedRole } from "@/shared/lib/comms-role";
import { useAuthStore } from "@/core/auth/auth.store";
import { SupervisorProjectDetail } from "./SupervisorProjectDetail";

export function SupervisorProjectDetailContent({ projectId }: { projectId: string }) {
  const role = useAuthStore((state) => state.user?.role);
  const canAccessComms = isCommsAllowedRole(role);
  const projectQuery = useProjectDetailQuery(projectId, "fields/supervisor");
  const areasQuery = useProjectAreasQuery(projectId, "fields/supervisor");
  const drawingsQuery = useProjectDrawingsQuery(projectId, undefined, undefined, "fields/supervisor");
  const commsQuery = useProjectCommsQuery(projectId, { attachmentsOnly: true }, { enabled: canAccessComms }, "fields/supervisor");
  const commsCount = commsQuery.data?.length ?? null;

  return (
    <SupervisorProjectDetail
      project={projectQuery.data}
      areas={areasQuery.data}
      drawingCount={drawingsQuery.data?.length ?? null}
      commsCount={commsCount}
      isLoading={projectQuery.isLoading || areasQuery.isLoading}
      isError={projectQuery.isError || areasQuery.isError}
      error={projectQuery.error ?? areasQuery.error}
      onRetry={() => {
        void projectQuery.refetch();
        void areasQuery.refetch();
        void drawingsQuery.refetch();
        if (canAccessComms) void commsQuery.refetch();
      }}
      canAccessComms={canAccessComms}
      isSiteManager={role === "SITE_MANAGER"}
    />
  );
}
