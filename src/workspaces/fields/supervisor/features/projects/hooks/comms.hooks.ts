import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { commsApi } from "@/workspaces/fields/supervisor/features/projects/api/comms.api";
import type { CommsFilterParams } from "@/workspaces/fields/supervisor/features/projects/types/comms.types";
import { useQuery } from "@tanstack/react-query";

export function useProjectCommsQuery(
  projectId: string,
  params?: CommsFilterParams,
  options?: { enabled?: boolean },
  surface: ApiSurface = "office",
) {
  return useQuery({
    placeholderData: surface === "fields/supervisor" ? scopedPlaceholder(QUERY_KEYS.comms.entries(surface, projectId, params ?? {}), { fields: ["search"] }) : undefined,
    queryKey: QUERY_KEYS.comms.entries(surface, projectId, params ?? {}),
    queryFn: ({ signal }) => commsApi.getEntries(projectId, params, surface, signal),
    enabled: Boolean(projectId) && (options?.enabled ?? true),
  });
}
