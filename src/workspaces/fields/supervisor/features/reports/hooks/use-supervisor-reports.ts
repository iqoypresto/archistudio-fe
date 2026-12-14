import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { reportApi } from "@/workspaces/fields/supervisor/features/reports/api/supervisor-report.api";
import type { ListReportsQuery, SubmitReportPayload } from "@/workspaces/fields/supervisor/features/reports/types/report.types";
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";

export async function refreshSupervisorReportQueries(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.supervisorHome.all }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reports.fieldHistory }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reportObligations.myAreasStatus, refetchType: "none" }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reportObligations.myWorkItems, refetchType: "all" }),
  ]);
}

export function useReportDetailQuery(reportId?: string | null, surface: ApiSurface = "office") {
  return useQuery({
    queryKey: QUERY_KEYS.reports.detail(surface, reportId),
    queryFn: () => reportApi.getReportById(reportId ?? "", surface),
    enabled: Boolean(reportId),
  });
}

export function useMyReportHistoryQuery(query: ListReportsQuery, enabled = true) {
  return useQuery({
    placeholderData: scopedPlaceholder(QUERY_KEYS.reports.fieldHistoryList(query), { fields: ["page", "search", "reportDate", "dateFrom", "dateTo", "sortBy", "sortOrder", "reportType", "isLate"] }),
    queryKey: QUERY_KEYS.reports.fieldHistoryList(query),
    enabled,
    queryFn: ({ signal }) => reportApi.listReports(query, "fields/supervisor", signal),
  });
}

export function useSubmitNewReportMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitReportPayload & { sessionId: string }) => reportApi.submitNew(payload),
    onSuccess: (report) => {
      queryClient.setQueryData(QUERY_KEYS.reports.fieldDetail(report.id), report);
      void refreshSupervisorReportQueries(queryClient);
    },
  });
}
