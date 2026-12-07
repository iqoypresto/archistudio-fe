import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { supervisorBootstrapApi } from "@/workspaces/fields/supervisor/features/finance/api/supervisor-bootstrap.api";


export function useSupervisorBootstrapQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.fieldBootstrap.all,
    queryFn: ({ signal }) => supervisorBootstrapApi.get(signal),
    enabled,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });
}
