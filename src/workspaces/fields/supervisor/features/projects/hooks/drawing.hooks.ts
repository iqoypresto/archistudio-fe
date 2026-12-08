import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { drawingApi } from "@/workspaces/fields/supervisor/features/projects/api/drawing.api";
import type { DrawingFilterParams } from "@/workspaces/fields/supervisor/features/projects/types/drawing.types";
import { useQuery } from "@tanstack/react-query";

export function useProjectDrawingsQuery(
  projectId: string,
  params?: DrawingFilterParams,
  options?: { enabled?: boolean },
  surface: ApiSurface = "office",
) {
  return useQuery({
    queryKey: QUERY_KEYS.drawings.list(surface, projectId, params ?? {}),
    queryFn: () => drawingApi.getDrawings(projectId, params, surface),
    enabled: Boolean(projectId) && (options?.enabled ?? true),
  });
}
