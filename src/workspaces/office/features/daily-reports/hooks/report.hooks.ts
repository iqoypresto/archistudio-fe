import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { reportApi } from "@/workspaces/office/features/daily-reports/api/report.api";
import type { ListReportsQuery } from "@/workspaces/office/features/daily-reports/types/report.types";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

export function useReportDetailQuery(reportId?: string | null, surface: ApiSurface = "office") {
  return useQuery({
    queryKey: QUERY_KEYS.reports.detail(surface, reportId),
    queryFn: () => reportApi.getReportById(reportId ?? "", surface),
    enabled: Boolean(reportId),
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
