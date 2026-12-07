import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { reportLockApi } from "@/workspaces/fields/supervisor/features/reports/api/report-lock.api";
import type { ListMyReportWorkItemsQuery } from "@/workspaces/fields/supervisor/features/reports/types/report-lock.types";


export function useMyAreasStatusQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.reportLocks.myAreasStatus,
    queryFn: () => reportLockApi.getMyAreasStatus(),
  });
}

export function useMyReportWorkItemsQuery(query: ListMyReportWorkItemsQuery, enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.reportLocks.workItems(query),
    enabled,
    queryFn: () => reportLockApi.listMyReportWorkItems(query),
  });
}
