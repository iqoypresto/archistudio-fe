import { useQuery } from "@tanstack/react-query";
import { managerSessionApi, type ManagerContextInput } from "../api/manager-session.api";
import { retryManagerContext } from "../lib/manager-context-status";
export function useManagerFormContext(context: ManagerContextInput) {
  return useQuery({ queryKey: ["site-manager-reports", "form-context", context],
    queryFn: ({ signal }) => managerSessionApi.context(context, signal),
    enabled: Boolean(context.areaId && (context.type === "WEEKLY" ? context.weekStart : context.eventDate)), retry: retryManagerContext });
}
