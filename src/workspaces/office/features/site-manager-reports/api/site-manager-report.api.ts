import type { ApiResponse, PaginatedResponse } from "@/core/types/api.types";
import type { CreateSiteManagerReportPayload, SiteManagerReportListItem, SiteManagerReportObligation } from "@/workspaces/office/features/site-manager-reports/types/site-manager-report.types";
import { api } from "@/core/api/http-client";
import { apiSurfacePath, type ApiSurface } from "@/core/api/api-surface";

export const siteManagerReportApi = {
  async obligations(signal?: AbortSignal): Promise<SiteManagerReportObligation[]> {
    const response = await api.get<ApiResponse<SiteManagerReportObligation[]>>("/field/site-manager/reports/obligations", { signal });
    return response.data.data;
  },
  async list(page = 1, pageSize = 20, signal?: AbortSignal, surface: ApiSurface = "field"): Promise<PaginatedResponse<SiteManagerReportListItem>> {
    const response = await api.get<PaginatedResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, "/site-manager/reports"), { params: { page, pageSize }, signal });
    return response.data;
  },
  async getById(reportId: string, signal?: AbortSignal, surface: ApiSurface = "field"): Promise<SiteManagerReportListItem> {
    const response = await api.get<ApiResponse<SiteManagerReportListItem>>(apiSurfacePath(surface, `/site-manager/reports/${reportId}`), { signal });
    return response.data.data;
  },
  async createWeekly(payload: CreateSiteManagerReportPayload): Promise<SiteManagerReportListItem> {
    const response = await api.post<ApiResponse<SiteManagerReportListItem>>("/field/site-manager/reports/weekly", payload);
    return response.data.data;
  },
  async createUrgent(payload: CreateSiteManagerReportPayload): Promise<SiteManagerReportListItem> {
    const response = await api.post<ApiResponse<SiteManagerReportListItem>>("/field/site-manager/reports/urgent", payload);
    return response.data.data;
  },
};
