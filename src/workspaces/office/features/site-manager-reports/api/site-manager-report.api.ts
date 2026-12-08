import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { SiteManagerReportListItem } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export const siteManagerReportApi = {
  async list(page = 1, pageSize = 20, signal?: AbortSignal, surface: ApiSurface = "office"): Promise<PaginatedResponse<SiteManagerReportListItem>> {
    const response = await api.get<PaginatedResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, "/site-manager/reports"), { params: { page, pageSize }, signal });
    return response.data;
  },
  async getById(reportId: string, signal?: AbortSignal, surface: ApiSurface = "office"): Promise<SiteManagerReportListItem> {
    const response = await api.get<ApiResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, `/site-manager/reports/${reportId}`), { signal });
    return response.data.data;
  },
};
