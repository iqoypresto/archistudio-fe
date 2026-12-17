import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/core/api/query-keys";
import { scopedPlaceholder } from "@/shared/lib/scoped-placeholder";
import { officeSiteManagerReportApi } from "@/workspaces/office/features/site-manager-reports/api/site-manager-report.api";
import type { OfficeSiteManagerReportFilters } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";

export function useOfficeSiteManagerReportHistoryQuery(
  filters: OfficeSiteManagerReportFilters = {},
) {
  const normalized: OfficeSiteManagerReportFilters = {
    page: filters.page ?? 1,
    pageSize: filters.pageSize ?? 20,
    ...(filters.projectId ? { projectId: filters.projectId } : {}),
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.dateFrom ? { dateFrom: filters.dateFrom } : {}),
    ...(filters.dateTo ? { dateTo: filters.dateTo } : {}),
  };
  const queryKey = QUERY_KEYS.siteManagerReports.officeHistory(normalized);

  return useQuery({
    queryKey,
    queryFn: ({ signal }) => officeSiteManagerReportApi.list(normalized, signal),
    placeholderData: scopedPlaceholder(queryKey, { fields: ["page"] }),
  });
}

export function useOfficeSiteManagerReportDetailQuery(reportId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.siteManagerReports.detail("office", reportId),
    queryFn: ({ signal }) => officeSiteManagerReportApi.getById(reportId, signal),
    enabled: Boolean(reportId),
  });
}
