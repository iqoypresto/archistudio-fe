import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { siteManagerReportApi } from "@/workspaces/office/features/site-manager-reports/api/site-manager-report.api";

export function useOfficeSiteManagerReportHistoryQuery(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: QUERY_KEYS.siteManagerReports.history("office", page, pageSize),
    queryFn: ({ signal }) => siteManagerReportApi.list(page, pageSize, signal, "office"),
  });
}

export function useOfficeSiteManagerReportDetailQuery(reportId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.siteManagerReports.detail("office", reportId),
    queryFn: ({ signal }) => siteManagerReportApi.getById(reportId, signal, "office"),
    enabled: Boolean(reportId),
  });
}
