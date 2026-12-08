import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { reportApi } from "../api/sm-supervisor-report.api";
import type { ListReportsQuery } from "../types/sm-supervisor-report.types";
export function useReportDetailQuery(id?: string | null, surface: ApiSurface = "fields/site-manager") {
  return useQuery({ queryKey: QUERY_KEYS.reports.detail(surface, id),
    queryFn: () => reportApi.getReportById(id ?? ""), enabled: Boolean(id) });
}
export function useMyReportHistoryQuery(query: ListReportsQuery, enabled = true) {
  return useQuery({ queryKey: ["sm-supervisor-reports", query], enabled,
    queryFn: ({ signal }) => reportApi.listReports(query, signal) });
}
