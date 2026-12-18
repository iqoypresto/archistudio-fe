import { useQuery } from "@tanstack/react-query";
import { projectApi } from "../api/project.api";
import { useAuthStore } from "@/core/auth/auth.store";

export function useProjectStorageStatus(projectId: string) {
  const user = useAuthStore(state => state.user);
  const enabled = user?.role === "OWNER" || user?.role === "ADMIN";
  const query = useQuery({
    queryKey: ["project-storage", user?.id, projectId],
    queryFn: ({ signal }) => projectApi.getStorageStatus(projectId, signal),
    enabled: enabled && Boolean(projectId),
    retry: false,
    refetchInterval: query => !query.state.error && query.state.data?.state === "PREPARING" ? 2_000 : false,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
  return { ...query, enabled };
}
