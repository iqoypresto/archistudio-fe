import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { supervisorHomeApi } from "../api/supervisor-home.api";
export function useSupervisorHomeQuery() {
  return useQuery({ queryKey: QUERY_KEYS.supervisorHome.all, queryFn: ({ signal }) => supervisorHomeApi.get(signal) });
}
