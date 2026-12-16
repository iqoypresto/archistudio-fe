import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { reportObligationApi } from "@/workspaces/fields/supervisor/features/reports/api/report-obligation.api";
import type { ListMyReportWorkItemsQuery } from "@/workspaces/fields/supervisor/features/reports/types/report-obligation.types";


export function useMyAreasStatusQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.reportObligations.myAreasStatus,
    queryFn: () => reportObligationApi.getMyAreasStatus(),
  });
}

export function useMyReportWorkItemsQuery(query: ListMyReportWorkItemsQuery, enabled = true) {
  return useQuery({
    placeholderData: scopedPlaceholder(QUERY_KEYS.reportObligations.workItems(query), { fields: ["page", "status"] }),
    queryKey: QUERY_KEYS.reportObligations.workItems(query),
    enabled,
    queryFn: ({ signal }) => reportObligationApi.listMyReportWorkItems(query, signal),
  });
}
