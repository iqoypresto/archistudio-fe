import { useQuery } from "@tanstack/react-query";
import { supervisorHomeApi } from "../api/supervisor-home.api";
export function useSupervisorHomeQuery() {
  return useQuery({ queryKey: ["supervisor-home"], queryFn: ({ signal }) => supervisorHomeApi.get(signal) });
}
