import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import type { ApiSurface } from "@/core/api/api-surface";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { useQuery } from "@tanstack/react-query";
import { reportApi } from "../api/sm-supervisor-report.api";
import type { ListReportsQuery } from "../types/sm-supervisor-report.types";
export function useReportDetailQuery(id?: string | null, surface: ApiSurface = "fields/site-manager") {
  return useQuery({ queryKey: QUERY_KEYS.reports.detail(surface, id),
    queryFn: ({ signal }) => reportApi.getReportById(id ?? "", signal), enabled: Boolean(id) });
}
export function useMyReportHistoryQuery(query: ListReportsQuery, enabled = true) {
  return useQuery({ placeholderData: scopedPlaceholder(["sm-supervisor-reports", query], { fields: ["page", "reportDate", "dateFrom", "dateTo", "search", "sortBy", "sortOrder", "reportType", "isLate"] }), queryKey: ["sm-supervisor-reports", query], enabled,
    queryFn: ({ signal }) => reportApi.listReports(query, signal) });
}
