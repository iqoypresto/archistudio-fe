import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { siteManagerBootstrapApi } from "@/workspaces/fields/site-manager/features/home/api/site-manager-bootstrap.api";


export function useSiteManagerBootstrapQuery(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.fieldBootstrap.all,
    queryFn: ({ signal }) => siteManagerBootstrapApi.get(signal),
    enabled,
    staleTime: 60_000,
    gcTime: 5 * 60_000,
  });
}
