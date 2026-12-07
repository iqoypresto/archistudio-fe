import { QUERY_KEYS } from "@/core/api/query-keys";
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { reportApi } from "@/workspaces/fields/site-manager/features/supervisor-reports/api/sm-supervisor-report.api";
import type { ApiSurface } from "@/core/api/api-surface";
import type {
  ListReportsQuery,
  ListArchivedReportsQuery,
  SubmitReportPayload,
} from "@/workspaces/fields/site-manager/features/supervisor-reports/types/sm-supervisor-report.types";


export async function refreshSupervisorReportQueries(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reports.fieldHistory }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reportLocks.myAreasStatus, refetchType: "none" }),
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.reportLocks.myWorkItems, refetchType: "all" }),
  ]);
}

export function useArchivedReportsQuery(
  query: ListArchivedReportsQuery,
  enabled = true,
  options?: { keepPreviousData?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.reports.officeArchive(query),
    enabled,
    queryFn: ({ signal }) => reportApi.listArchive(query, signal),
    placeholderData: options?.keepPreviousData ? keepPreviousData : undefined,
  });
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
    queryKey: QUERY_KEYS.reports.fieldHistoryList(query),
    enabled,
    queryFn: ({ signal }) => reportApi.listReports(query, "field", signal),
  });
}

export function useOfficeReportsQuery(
  query: ListReportsQuery,
  enabled = true,
  options?: { keepPreviousData?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.reports.officeList(query),
    enabled,
    queryFn: ({ signal }) => reportApi.listReports(query, "office", signal),
    placeholderData: options?.keepPreviousData ? keepPreviousData : undefined,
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
