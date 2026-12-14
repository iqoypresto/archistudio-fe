import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { projectApi } from "@/workspaces/fields/supervisor/features/projects/api/project.api";
import type { ProjectFilterParams } from "@/workspaces/fields/supervisor/features/projects/types/project.types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useProjectsQuery(params: ProjectFilterParams, options?: {
  enabled?: boolean;
  staleTime?: number;
  keepPreviousData?: boolean;
  surface?: ApiSurface;
}) {
  const surface = options?.surface ?? "office";
  return useQuery({
    queryKey: QUERY_KEYS.projects.list(surface, params),
    queryFn: ({ signal }) => projectApi.getProjects(params, surface, signal),
    enabled: options?.enabled ?? true,
    staleTime: options?.staleTime,
    placeholderData: options?.keepPreviousData ? surface === "fields/supervisor" ? scopedPlaceholder(QUERY_KEYS.projects.list(surface, params), { fields: ["page", "sortBy", "sortOrder", "search"] }) : keepPreviousData : undefined,
  });
}

export function useProjectDetailQuery(id: string, surface: ApiSurface = "office") {
  return useQuery({
    queryKey: QUERY_KEYS.projects.detail(surface, id),
    queryFn: () => projectApi.getProjectById(id, surface),
    enabled: Boolean(id),
  });
}
