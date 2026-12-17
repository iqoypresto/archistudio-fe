import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type {
  OfficeSiteManagerReportFilters,
  SiteManagerReportListItem,
} from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath } from "@/core/api/api-surface";

export const officeSiteManagerReportApi = {
  async list(
    filters: OfficeSiteManagerReportFilters = {},
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<SiteManagerReportListItem>> {
    const { projectId, type, dateFrom, dateTo, page = 1, pageSize = 20 } = filters;
    const params: Record<string, string | number> = { page, pageSize };
    if (projectId) params.projectId = projectId;
    if (type) params.type = type;
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    const response = await api.get<PaginatedResponse<SiteManagerReportListItem>>(
      apiSurfacePath("office", "/site-manager/reports"),
      { params, signal },
    );
    return response.data;
  },

  async getById(reportId: string, signal?: AbortSignal): Promise<SiteManagerReportListItem> {
    const response = await api.get<ApiResponse<SiteManagerReportListItem>>(
      apiSurfacePath("office", `/site-manager/reports/${encodeURIComponent(reportId)}`),
      { signal },
    );
    return response.data.data;
  },
};

export const siteManagerReportApi = officeSiteManagerReportApi;
