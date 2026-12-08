import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { areaApi } from "@/workspaces/fields/supervisor/features/projects/api/area.api";
import { useQuery } from "@tanstack/react-query";

export function useProjectAreasQuery(projectId: string, surface: ApiSurface = "office") {
  return useQuery({
    queryKey: QUERY_KEYS.areas.project(surface, projectId),
    queryFn: () => areaApi.getAreasByProject(projectId, surface),
    enabled: Boolean(projectId),
  });
}
